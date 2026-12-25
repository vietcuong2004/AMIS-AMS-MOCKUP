# Cài đặt ba-design-fe

Giải nén sao cho thư mục `ba-design-fe` chứa trực tiếp `SKILL.md` và `references/`.

Claude Code: đặt vào `~/.claude/skills/ba-design-fe/` (cá nhân) hoặc `.claude/skills/ba-design-fe/` (repository). Gọi `/ba-design-fe` hoặc yêu cầu Claude sử dụng skill ba-design-fe trước khi làm frontend.

Codex: đặt vào `.agents/skills/ba-design-fe/` tại repository hoặc `~/.agents/skills/ba-design-fe/` cho cá nhân. Gọi `$ba-design-fe` trong môi trường hỗ trợ skills hoặc yêu cầu dùng skill theo tên.

Để yêu cầu tuân thủ cả khi agent không tự chọn skill, bổ sung vào CLAUDE.md hoặc AGENTS.md: “For every Vue frontend task, load the ba-design-fe skill and follow its mandatory rules before editing code.”

Ví dụ: “Sử dụng ba-design-fe để khởi tạo dự án Vue 3 + JavaScript Options API.” hoặc “Sử dụng ba-design-fe để bổ sung màn hình kiểm kê, giữ nguyên kiến trúc hiện hữu.”

Skill không tự cưỡng chế hành vi agent bằng runtime. Cần lint/test/CI nếu muốn kiểm soát tự động. Đường dẫn cài đặt và cách gọi phụ thuộc phiên bản công cụ; chưa kiểm thử trực tiếp trên Claude Code/Codex.

## Local Foundation Starter

`starter/` contains a runnable Vue 3 Options API JavaScript foundation with local UI controls, BaseAPI, messageBox, Vuex, Router, i18n and a login example. Read `references/foundation-contracts.md` and `starter/README.md`. It is not official `@misa/ui-control`.
