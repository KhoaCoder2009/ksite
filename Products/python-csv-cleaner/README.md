# Python CSV Cleaner (bản thử)

Công cụ dòng lệnh dùng thư viện chuẩn Python để làm sạch CSV: bỏ khoảng trắng
đầu/cuối ở tên cột và giá trị, nhận BOM UTF-8 ở đầu vào, tự nhận diện dấu phân
cách phổ biến và ghi kết quả theo UTF-8 BOM để tương thích tốt hơn với Excel.

## Yêu cầu

- Python 3.9 trở lên
- Không cần cài package bên ngoài

## Cách dùng

```powershell
python clean_csv.py input.csv output.csv
```

Tệp đầu ra phải khác tệp đầu vào. Nếu tên cột trống hoặc trùng sau khi chuẩn
hóa, công cụ báo lỗi và không thay thế tệp đầu ra hiện có.

## Trạng thái bán

Đây là gói thử nghiệm để hoàn thiện listing KRobo. Giá, giấy phép thương mại và
gói tải chính thức cần được xác nhận trước khi xuất bản.
