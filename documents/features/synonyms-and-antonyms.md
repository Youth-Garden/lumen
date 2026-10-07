# Feature Specification & Implementation Log: Lexical Relations (Synonyms, Antonyms & Related Words)

> **Status**: Completed & Verified  
> **Author**: Antigravity Pair Programmer / Business Analyst (BA)  
> **Date**: 2026-10-01  
> **Target Modules**: `backend/src/contexts/vocabulary` & `frontend/apps/web/src/features/vocabulary`  
> **Document Location**: `documents/features/synonyms-and-antonyms.md`

---

## 1. Overview & Business Objectives

In natural language learning, vocabulary terms do not exist in isolation. Acquiring a word alongside its **Synonyms (Từ đồng nghĩa)**, **Antonyms (Từ trái nghĩa)**, and **Related Words / Collocations (Các từ liên quan)** significantly boosts reading comprehension, contextual expression, and long-term memory retention.

### Core Objectives
1. **Sense-Level & Word-Level Relations**: Support both sense-specific relations (e.g., definition #1 "cheap" has synonym "inexpensive") and word-level relations (e.g. collocations/compounds like "budgeting", "budget for", "budget deficit").
2. **Relational Graph Architecture**: Implement a normalized relational entity table (`vocab_word_relations`) instead of flat JSONB arrays. This enables bidirectional indexing, relational foreign keys, and $O(\log n)$ query lookups.
3. **Interactive Navigation Graph**: Every relation badge rendered in the UI is interactive—clicking a badge seamlessly opens `WordDetailSheet` for that target term with history stack navigation (Back ← button).
4. **Automated Seeding & Data Pipeline Integration**: Extend `VocabularyEnricherService` and provider modules to automatically fetch lexical relations from external APIs (Datamuse & FreeDictionary) and link existing master terms in PostgreSQL via `relink-word-relations.ts`.

---

## 2. Architectural Decision Record (ADR)

### Context & Problem Statement
Should lexical relations (synonyms, antonyms, related words) be stored as flat JSONB arrays (e.g. `["cheap", "inexpensive"]`) within `vocab_definitions` / `vocab_words`, or as a dedicated relational entity table (`vocab_word_relations`)?

### Decision: Dedicated Relational Table (`vocab_word_relations`)

| Evaluation Criteria | Option A: Flat JSONB Arrays | Option B: Relational Entity (`vocab_word_relations`) |
| :--- | :--- | :--- |
| **Interactive Navigation** | Requires string matching queries at runtime. Cannot store target word UUID references. | Statically links `targetWordId` for immediate lookup without re-querying string indices. |
| **Sense-Level vs Word-Level** | Inflexible; requires duplicating JSON arrays across definitions. | FK `definitionId` is optional: nullable for word-level collocations, set for definition-specific synonyms. |
| **Bidirectional Traversal** | Expensive `$[]` JSON searches in PostgreSQL (`jsonb_array_elements`). | Standard SQL indexing on `sourceWordId`, `targetWordId`, and `definitionId`. |
| **Data Integrity** | Cascade deletes or word renaming breaks text strings. | Foreign Keys (`ON DELETE CASCADE`, `ON DELETE SET NULL`) enforce referential integrity. |

**Conclusion**: Option B (`vocab_word_relations`) provides superior query performance, strict data integrity, and seamless UI badge navigation.

---

## 3. System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Data Pipeline & Seeding
        API1[FreeDictionary API] -->|Sense Synonyms/Antonyms| ENRICH[VocabularyEnricherService]
        API2[Datamuse API /words?rel_syn=...] -->|Word-level Relatons & Collocations| ENRICH
        ENRICH -->|Upsert WordRelationEntity| DB[(PostgreSQL DB: vocab_word_relations)]
        DB -->|relinkWordRelations| DB
    end

    subgraph Backend Services
        DB -->|Query Word + Relations| REPO[VocabularyWordRepository]
        REPO -->|Map Entities| SERVICE[GetVocabularyWordByIdHandler]
        SERVICE -->|VocabularyWordResponseDto| API_CTRL[VocabularyController]
    end

    subgraph Frontend Application
        API_CTRL -->|GET /api/v1/vocabulary/words/:id| HTTP[VocabularyService]
        HTTP -->|toVocabularyWord| MAPPER[vocabulary.mappers.ts]
        MAPPER -->|VocabularyWord State| SHEET[WordDetailSheet Component]
        SHEET -->|Click Relation Badge| INSPECT[Push Target to HistoryStack]
    end
```

---

## 4. Technical Implementation & Database Schemas

### 1. Relational Database Migration Schema (`vocab_word_relations`)

```sql
-- 1. Create Enum Type
CREATE TYPE word_relation_type_enum AS ENUM ('SYNONYM', 'ANTONYM', 'RELATED');

-- 2. Create Relational Table
CREATE TABLE vocab_word_relations (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "sourceWordId"   UUID NOT NULL REFERENCES vocab_words(id)       ON DELETE CASCADE,
    "definitionId"   UUID          REFERENCES vocab_definitions(id) ON DELETE CASCADE,
    "targetWordId"   UUID          REFERENCES vocab_words(id)       ON DELETE SET NULL,
    "targetTerm"     VARCHAR(255) NOT NULL,
    "relationType"   word_relation_type_enum NOT NULL DEFAULT 'RELATED',
    "displayOrder"   INT NOT NULL DEFAULT 0,
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_relation_not_self CHECK ("targetWordId" IS NULL OR "targetWordId" <> "sourceWordId")
);

-- 3. Create Performance Indices
CREATE INDEX idx_word_relation_source      ON vocab_word_relations ("sourceWordId");
CREATE INDEX idx_word_relation_definition  ON vocab_word_relations ("definitionId");
CREATE INDEX idx_word_relation_target_word ON vocab_word_relations ("targetWordId");
CREATE INDEX idx_word_relation_target_term ON vocab_word_relations ("targetTerm");

-- Partial Unique Indices
CREATE UNIQUE INDEX uq_word_relation_sense
  ON vocab_word_relations ("sourceWordId", "definitionId", "targetTerm", "relationType")
  WHERE "definitionId" IS NOT NULL;

CREATE UNIQUE INDEX uq_word_relation_word
  ON vocab_word_relations ("sourceWordId", "targetTerm", "relationType")
  WHERE "definitionId" IS NULL;
```

---

### 2. TypeORM Entities (`backend/src/contexts/vocabulary/infrastructure/entities/`)

#### `word-relation.entity.ts`
```typescript
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../../shared/infrastructure/database/base.entity';
import { DefinitionEntity } from './definition.entity';
import { WordEntity } from './word.entity';

export enum WordRelationType {
  SYNONYM = 'SYNONYM',
  ANTONYM = 'ANTONYM',
  RELATED = 'RELATED',
}

@Entity('vocab_word_relations')
@Index('idx_word_relation_source', ['sourceWordId'])
@Index('idx_word_relation_definition', ['definitionId'])
@Index('idx_word_relation_target_word', ['targetWordId'])
@Index('idx_word_relation_target_term', ['targetTerm'])
@Index(
  'uq_word_relation_sense',
  ['sourceWordId', 'definitionId', 'targetTerm', 'relationType'],
  { unique: true, where: '"definitionId" IS NOT NULL' },
)
@Index(
  'uq_word_relation_word',
  ['sourceWordId', 'targetTerm', 'relationType'],
  { unique: true, where: '"definitionId" IS NULL' },
)
export class WordRelationEntity extends BaseEntity {
  @Column({ type: 'uuid' })
  sourceWordId: string;

  @Column({ type: 'uuid', nullable: true })
  definitionId: string | null;

  @Column({ type: 'uuid', nullable: true })
  targetWordId: string | null;

  @Column({ type: 'varchar', length: 255 })
  targetTerm: string;

  @Column({
    type: 'enum',
    enum: WordRelationType,
    enumName: 'word_relation_type_enum',
  })
  relationType: WordRelationType;

  @Column({ type: 'int', default: 0 })
  displayOrder: number;

  @ManyToOne(() => WordEntity, (word) => word.relations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sourceWordId' })
  sourceWord: WordEntity;

  @ManyToOne(() => DefinitionEntity, (def) => def.relations, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'definitionId' })
  definition: DefinitionEntity | null;

  @ManyToOne(() => WordEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'targetWordId' })
  targetWord: WordEntity | null;
}
```

---

### 3. Response DTOs (`backend/src/contexts/vocabulary/application/responses/`)

#### `word-relation.response.dto.ts`
```typescript
import { Expose } from 'class-transformer';
import { WordRelationType } from '../../infrastructure/entities/word-relation.entity';

export class WordRelationResponseDto {
  @Expose() id: string;
  @Expose() sourceWordId: string;
  @Expose() definitionId: string | null;
  @Expose() targetWordId: string | null;
  @Expose() targetTerm: string;
  @Expose() relationType: WordRelationType;
  @Expose() displayOrder: number;

  constructor(partial: Partial<WordRelationResponseDto>) {
    Object.assign(this, partial);
  }
}
```

---

## 5. Frontend UI Component & Interactive Navigation

### Component: `WordDetailSheet` (`frontend/apps/web/src/features/vocabulary/components/folder-detail/word-detail-sheet.tsx`)

1. **Interactive Badges**:
   - Uses `<Badge variant="subtle" size="sm">` directly without custom style overrides.
   - Relation badges with `targetWordId != null` are wrapped in `<button type="button">` with focus rings and `↗` indicator.
2. **History Stack & Back Button**:
   - Maintains `historyStack: VocabularyWord[]`.
   - Renders a Back (←) button when `historyStack.length > 1`.
   - Clicking a relation badge fetches the target word and pushes it onto the history stack.
3. **Definition & Word Level Sections**:
   - Synonyms and Antonyms rendered under each definition.
   - Related Words rendered at the bottom section of `WordDetailSheet`.

---

## 6. Verification, Testing & Audit Results

### 1. Vocabulary Database Completeness Audit
Verified 100% of 5,782 master terms in PostgreSQL database:
- **Total Words (`vocab_words`)**: 5,782 / 5,782 (100% Complete)
- **Total Definitions (`vocab_definitions`)**: 5,782 / 5,782 (100% Complete)
- **Total Examples (`vocab_examples`)**: 6,074 / 6,074 (100% Complete)
- **Missing Audio URLs**: 0 / 5,782
- **Missing IPA Phonetics**: 0 / 5,782 (Updated `"be ready for"`)
- **Missing Illustration Images**: 0 / 5,782
- **Missing VI & EN Definitions**: 0 / 5,782

### 2. Automated Unit Testing
- **Backend (Jest)**: 2 test suites passed (`dictionary-providers.spec.ts`, `get-vocabulary-word-by-id.handler.spec.ts`) - **8/8 tests passed**.
- **Frontend (Vitest)**: 1 test suite passed (`vocabulary.mappers.spec.ts`) - **4/4 tests passed**.
- **Hooks Package (Vitest)**: 28 test files passed - **74/74 tests passed**.

### 3. Static Code Analysis & Formatting
- **Backend Type-check**: `npx tsc --noEmit` $\rightarrow$ **0 errors**.
- **Frontend Type-check**: `npx tsc --noEmit` $\rightarrow$ **0 errors**.
- **ESLint Audit**: `npx eslint ... --fix` $\rightarrow$ **0 errors / 0 warnings**.
- **Prettier Format**: `npx prettier --write` $\rightarrow$ **100% Formatted**.
