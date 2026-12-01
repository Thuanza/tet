# Ghi điểm bài Tết

## Chạy thử
```
npm install
npm run dev
```

## Đưa lên GitHub Pages
1. Tạo repo trống trên GitHub, rồi trong thư mục dự án:
```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```
2. Chạy `npm run deploy` (tự build và đẩy thư mục `dist` lên nhánh `gh-pages`).
3. Vào repo → Settings → Pages → Source: "Deploy from a branch" → chọn nhánh `gh-pages`, thư mục `/ (root)`.
4. Site có tại `https://<user>.github.io/<repo>/`.

Dữ liệu lưu trong trình duyệt (localStorage) của từng máy.
