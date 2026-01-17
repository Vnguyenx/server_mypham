const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(jsonServer.bodyParser);

// --- 1. XỬ LÝ ĐĂNG KÝ (REGISTER) ---
server.post('/register', (req, res) => {
    const { username, password, name } = req.body;
    const db = router.db; // Lấy dữ liệu từ db.json
    
    // Kiểm tra xem username đã tồn tại chưa
    const userExists = db.get('users').find({ username }).value();

    if (userExists) {
        return res.status(400).json({ success: false, message: "Tên đăng nhập đã tồn tại!" });
    }

    // Nếu chưa có, tạo user mới
    const newUser = {
        id: Date.now(), // Tạo ID tạm thời bằng timestamp
        username,
        password,
        name,
        role: "customer" // Mặc định là khách hàng
    };

    db.get('users').push(newUser).write();
    res.json({ success: true, message: "Đăng ký thành công!", user: newUser });
});

// --- 2. XỬ LÝ ĐĂNG NHẬP (LOGIN) ---
server.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = router.db.get('users').find({ username, password }).value();
    
    if (user) {
        res.json({ 
            success: true, 
            message: "Đăng nhập thành công!",
            user: { id: user.id, username: user.username, name: user.name, role: user.role } 
        });
    } else {
        res.status(401).json({ success: false, message: "Sai tài khoản hoặc mật khẩu!" });
    }
});

// --- 3. CÁC ROUTE MẶC ĐỊNH (Sản phẩm, Đơn hàng, v.v.) ---
// Những gì không viết ở trên sẽ được json-server xử lý tự động ở đây
server.use(router);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log('================================================');
    console.log(`Fake API dang chay tai: http://localhost:${PORT}`);
    console.log('================================================');
});