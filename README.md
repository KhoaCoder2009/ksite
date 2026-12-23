# KRobo

Portfolio cá nhân và cửa hàng website mẫu, công cụ do KRobo phát triển.

Giao diện lấy cảm hứng từ truyện tranh, dùng ảnh anime KRobo trong khung nổi 3D
CSS, bảng màu tím/bạc hà/vàng và chuyển động nhẹ có tôn trọng cài đặt giảm
chuyển động của thiết bị.

## Yêu cầu

- Node.js 20.9 trở lên
- npm

## Chạy trên máy

1. Mở terminal tại thư mục dự án.
2. Cài các gói: `npm install`
3. Tạo `.env.local` khi cần cấu hình dịch vụ backend. Không đưa khóa bí mật lên Git.
4. Chạy ứng dụng: `npm run dev`
5. Mở `http://localhost:3000`.

Các lệnh kiểm tra:

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Deploy lên Vercel

Vercel tự nhận diện Next.js; không cần thêm `vercel.json`. Khi tạo project,
chọn repository chứa toàn bộ mã nguồn này, đặt Root Directory là thư mục có
`package.json`, Framework Preset là Next.js và giữ lệnh build mặc định
`npm run build`. `package-lock.json` đã có để Vercel cài đúng phiên bản package.

Trong Project Settings → Environment Variables, cấu hình các biến sau cho môi
trường Production (và Preview nếu cần):

- `NEXT_PUBLIC_SITE_URL`: URL chính thức, ví dụ `https://ten-mien-cua-ban`.
- `NEXT_PUBLIC_SUPABASE_URL`: URL project Supabase.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: publishable key của Supabase.
- `SUPABASE_SECRET_KEY`: secret key mới đã rotate; chỉ dùng phía server, không
  thêm tiền tố `NEXT_PUBLIC_`.
- `CONTACT_RATE_LIMIT_SECRET`: chuỗi ngẫu nhiên tối thiểu 32 ký tự; có thể sinh
  cục bộ bằng lệnh ở phần Cấu hình Supabase.

Sau khi có domain Vercel, thêm `https://ten-mien-cua-ban/auth/callback` vào
Supabase Authentication → URL Configuration → Redirect URLs và đặt Site URL
đúng domain Production. Google OAuth được cấu hình trong Supabase Dashboard;
không cần đưa Google client secret vào mã nguồn hoặc biến client của Vercel.
Sau mỗi lần đổi environment variable, redeploy để áp dụng.

**Lưu ý:** repository hiện chỉ có commit README; các file ứng dụng vẫn chưa được
push lên GitHub. Vercel cần toàn bộ source (`app/`, `components/`, `lib/`,
`public/`, `package.json`, `package-lock.json` và các cấu hình) để build. Không
commit `.env.local` hay secret key.

## Cấu hình Supabase

Project reference hiện được đặt trong `.vscode/mcp.json`. Mở workspace trong VS
Code, đăng nhập Supabase MCP bằng OAuth khi được nhắc, rồi reload cửa sổ VS Code.

Tạo `.env.local` từ `.env.example` và điền URL cùng publishable key trong
Supabase Dashboard. Secret key chỉ đặt trong `.env.local` ở máy chủ; tuyệt đối
không đưa vào biến `NEXT_PUBLIC_*`, trình duyệt, Git hoặc chat. Đã có secret key
được gửi trong cuộc hội thoại trước: hãy thu hồi/rotate key đó trong Supabase
Dashboard trước khi dùng project, rồi chỉ lưu key mới cục bộ.

Tạo `CONTACT_RATE_LIMIT_SECRET` cục bộ bằng lệnh PowerShell:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Giữ giá trị sinh ra trong `.env.local`; không gửi giá trị này cho người khác.

Migration `20261223151645_storefront_security.sql` đã được áp dụng lên project
Supabase thử nghiệm. Không chạy lại migration này hoặc `seed.sql` trên hosted
project; thay đổi schema sau này phải tạo migration mới. Lệnh
`supabase db reset` chỉ dành cho database local và sẽ xóa dữ liệu local hiện có.

Để kiểm thử database local cần cài và khởi động Docker Desktop, sau đó chạy
`npx supabase start`. Kiểm thử chính sách bằng `npx supabase test db`; sinh lại
kiểu từ schema đang chạy bằng
`npx supabase gen types --schema public > lib/supabase/database.types.ts`.
Không chạy lệnh reset nếu cần giữ dữ liệu local.

### Đăng nhập Google

1. Tạo OAuth Client ID kiểu Web trong Google Cloud Console.
2. Thêm URL callback Supabase Auth hiển thị trong Authentication → Providers →
   Google vào danh sách Authorized redirect URIs của Google.
3. Bật Google provider trong Supabase Authentication và nhập Client ID/secret ở
   Dashboard; không commit các secret này.
4. Trong Supabase Authentication → URL Configuration, thêm URL local
   `http://localhost:3000/auth/callback` và URL production tương ứng vào
   Redirect URLs. Đặt `NEXT_PUBLIC_SITE_URL` bằng origin của website đang chạy.
5. Đăng nhập thử bằng tài khoản Google; hồ sơ role `customer` được tạo tự động.

Trong Authentication → Rate Limits của project hosted, giữ giới hạn sign-in /
sign-up và email phù hợp với quy mô ứng dụng; cấu hình trong `supabase/config.jsonc`
chỉ áp dụng cho Supabase local, không tự thay đổi giới hạn của project hosted.

### Cấp quyền quản trị

Đăng ký và xác nhận email của tài khoản bạn trước. Sau khi xác minh email, mở
PowerShell ở thư mục dự án và chạy:

```powershell
node --env-file=.env.local scripts\promote-admin.mjs --email "email-cua-ban@example.com" --confirm-email "email-cua-ban@example.com"
```

Script yêu cầu xác nhận chính xác email, tìm đúng Auth account và chỉ cập nhật
role của hồ sơ tương ứng. Chạy bằng key mới có quyền quản trị project; không chia
sẻ đầu ra có chứa thông tin bí mật. Tài khoản không thể tự nâng quyền từ giao
diện.

Không gửi hoặc lưu service-role key, secret key hay token trong mã nguồn. Việc
áp dụng migration hosted cần thực hiện có chủ đích sau khi đăng nhập MCP và xác
nhận project đích.

## Việc cần bổ sung

- Khẩu hiệu, tiểu sử, kỹ năng và kinh nghiệm.
- Dự án thật: tên, mô tả, ảnh và liên kết.
- Sản phẩm thật: tên, loại, mô tả, giá VND, ảnh, bản demo và thông tin cài đặt.
- Tài khoản GitHub và đường dẫn Zalo (nếu muốn hiển thị).

## Trạng thái tính năng

- Portfolio, trang sản phẩm, lọc và phân trang cửa hàng lấy nội dung đã xuất
  bản từ Supabase.
- Email/Google Auth, form liên hệ có giới hạn tốc độ, quản trị nội dung, ảnh và
  tệp phiên bản được chuẩn bị trong giai đoạn này.
- VietQR/payOS, webhook, đơn hàng mới và URL tải có thời hạn chưa được bật.
  Nút thanh toán và tải xuống sẽ chỉ mở sau khi hoàn tất giai đoạn tích hợp và
  kiểm thử bảo mật.
- Không có dự án, sản phẩm, giá hay thành tích mẫu nào được xuất bản. Seed local
  được đánh dấu SAMPLE ONLY và để ở trạng thái nháp.

Chạy kiểm tra bằng `npm run lint`, `npm run typecheck` và `npm run build`.

# ksite
