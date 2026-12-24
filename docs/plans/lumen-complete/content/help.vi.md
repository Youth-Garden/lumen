---
route: /help
lang: vi
title: Trợ giúp
---

## Bắt đầu {#start}

<!-- waiting: EXP-01 -->

## Một phiên học diễn ra thế nào {#session}

Mỗi phiên gồm từ đến lúc ôn và từ mới, theo thứ tự này:

1. Từ đang học hoặc vừa quên.
2. Từ đến hạn. Từ bạn còn nhớ nhiều được đưa ra trước, để bạn không quên thêm.
3. Từ mới trong thư mục.

**Từ mới.** Xem từ, rồi chọn “Đã biết từ này” hoặc “Học từ này”. Từ bạn đã biết sẽ lâu quay lại hơn.

**Bài tập.** Bạn chọn đáp án đúng, rồi gõ từ. Đúng cả hai mới tính là một lượt ôn. Nếu sai, từ đó quay lại sau trong cùng phiên.

**Thẻ ghi nhớ.** Lật thẻ rồi tự chọn một trong [bốn mức đánh giá](#ratings).

Kết quả được lưu sau từng từ, nên bạn có thể rời phiên học bất cứ lúc nào. Nếu bạn rời đi khi chưa làm xong các bài tập của một từ, từ đó chưa được tính.

## Bốn mức đánh giá {#ratings}

Sau khi lật thẻ, hãy chọn mức đúng với trí nhớ của bạn lúc đó.

| Phím | Mức | Chọn khi |
| --- | --- | --- |
| 1 | Quên | Bạn không nhớ ra, hoặc nhớ sai |
| 2 | Khó | Bạn nhớ ra nhưng rất vất vả |
| 3 | Nhớ | Bạn nhớ ra sau khi nghĩ một chút |
| 4 | Dễ | Bạn nhớ ra ngay |

Thời gian ghi dưới mỗi nút là khoảng cách tới lần ôn tiếp theo. Nếu bạn đã quên, hãy chọn “Quên”, đừng chọn “Khó”. Như vậy từ mới quay lại đúng lúc.

Với bài tập, Lumen tự chọn mức: sai là “Quên”, đúng là “Nhớ”. Đúng nhưng có dùng gợi ý thì là “Khó” khi bạn đang ôn lại từ đã học.

Bấm nhầm? Chọn “Hoàn tác” hoặc nhấn phím Z trước khi chấm từ tiếp theo.

## Vì sao từ quay lại và cây có nghĩa gì {#memory}

Trí nhớ về một từ mờ dần theo thời gian. Lumen ước tính lúc bạn sắp quên và đưa từ đó trở lại. Mỗi lần bạn nhớ, khoảng cách tới lần sau thường dài hơn. Khi bạn quên, từ quay lại sớm.

Khoảng cách này khác nhau giữa các từ, vì nó dựa trên chính các lần ôn của bạn. Một từ nằm trong nhiều thư mục vẫn chỉ có một lịch ôn.

Cây cho biết bạn đang nhớ từ đó đến đâu:

| Cấp | Tên | Lần ôn tiếp theo |
| ---: | --- | --- |
| 1 | Mới học | Dưới 1 ngày |
| 2 | Bắt đầu nhớ | 1 đến 2 ngày |
| 3 | Nhớ lâu | 3 đến 6 ngày |
| 4 | Thuộc lòng | 7 đến 29 ngày |
| 5 | Thông thạo | 30 ngày trở lên |

Khi bạn quên một từ, cây trở về cấp 1. Cây lớn lại khi bạn nhớ từ đó.

## Giới hạn mỗi ngày và học lại sau khi nghỉ {#limits}

Lumen đưa ra tối đa 10 từ mới và 100 lượt ôn mỗi ngày. Bạn có thể đổi trong cài đặt học: từ 0 đến 100 từ mới, từ 10 đến 1.000 lượt ôn. Từ đang học hoặc vừa quên không tính vào giới hạn ôn.

Muốn học tiếp khi đã đủ? Chọn “Học thêm” để có tối đa 20 từ đến hạn. Nếu không còn từ đến hạn, bạn có tối đa 10 từ mới. Giới hạn đã đặt không đổi.

Ngày học mới bắt đầu lúc 0 giờ theo múi giờ của bạn.

**Khi bạn nghỉ vài ngày,** không có gì bị đặt lại. Từ đến hạn được chia ra nhiều ngày theo giới hạn ôn. Khi số từ đến hạn còn nhiều hơn giới hạn, Lumen cho ôn từ cũ trước và từ mới sẽ tự quay lại sau. Nếu vẫn muốn học từ mới, chọn “Vẫn học từ mới”.

## Mục tiêu, chuỗi ngày và lượt giữ chuỗi {#streak}

**Mục tiêu** tính bằng phút. Mỗi từ được tính 1 phút và 1 XP, nhiều nhất một lần mỗi ngày. Bạn có thể đặt mục tiêu từ 5 đến 180 phút.

<!-- with: FEAT-03 -->
**Nghe chép** tính 1 phút cho mỗi câu bạn trả lời và 1 XP cho mỗi câu đúng hoàn toàn. Mỗi bài được tính một lần mỗi ngày.
<!-- /with -->

**Chuỗi ngày** là số ngày liên tiếp bạn có học. Chỉ cần ôn một từ là ngày đó được tính, dù chưa đạt mục tiêu.

**Lượt giữ chuỗi** giữ chuỗi ngày khi bạn nghỉ. Mỗi ngày nghỉ dùng một lượt, Lumen tự dùng cho bạn.

- Bạn có 1 lượt khi bắt đầu chuỗi ngày, và thêm 1 lượt cho mỗi ngày học liên tiếp.
- Bạn giữ được nhiều nhất 5 lượt.
- Bạn có thể mua một lượt bằng 500 XP. Việc mua không làm giảm XP trên bảng xếp hạng.
- Nếu số ngày nghỉ nhiều hơn số lượt còn lại, chuỗi ngày bắt đầu lại.

## Học khi không có mạng {#offline}

Bạn cần có mạng để mở Lumen. Nếu mất mạng giữa phiên học, bạn vẫn học tiếp được những từ đã tải. Kết quả được giữ trên thiết bị và tự gửi khi có mạng trở lại.

- Số kết quả đang chờ hiện ở đầu màn hình học.
- Đừng xóa dữ liệu trình duyệt khi còn kết quả đang chờ.
- Hãy để thiết bị có mạng trong vòng 72 giờ. Kết quả gửi muộn hơn vẫn cập nhật lịch ôn, nhưng không được tính vào XP, mục tiêu và chuỗi ngày.

## Lời nhắc {#reminders}

<!-- waiting: EXP-02 -->

## Dữ liệu của bạn {#data}

<!-- waiting: EXP-03, EXP-04 -->

## Báo lỗi và liên hệ {#contact}

<!-- waiting: EXP-07 -->
