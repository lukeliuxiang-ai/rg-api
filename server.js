// 睿观生涯教练 · 会员测评系统后端
// 部署说明：把这个文件和 db.json 一起上传到 Render.com 或你的服务器

const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults({
    static: './public'  // 托管前端文件
});

server.use(middlewares);
server.use(jsonServer.bodyParser);

// CORS 配置 - 允许你的网站访问
server.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// ===== 会员注册 =====
server.post('/api/register', (req, res) => {
    const db = router.db;
    const { name, memberId, password, phone, email } = req.body;

    if (!name || !memberId || !password) {
        return res.status(400).json({ error: '姓名、会员ID和密码不能为空' });
    }

    const existing = db.get('members').find({ memberId }).value();
    if (existing) {
        return res.status(400).json({ error: '会员ID已存在，请直接登录' });
    }

    const member = {
        id: Date.now().toString(),
        name,
        memberId,
        password,
        phone: phone || '',
        email: email || '',
        createdAt: new Date().toISOString(),
        status: 'active'
    };

    db.get('members').push(member).write();
    res.json({ 
        success: true, 
        member: { 
            id: member.id, 
            name, 
            memberId 
        } 
    });
});

// ===== 会员登录 =====
server.post('/api/login', (req, res) => {
    const db = router.db;
    const { memberId, password } = req.body;

    const member = db.get('members').find({ memberId, password }).value();
    if (!member) {
        return res.status(401).json({ error: '会员ID或密码错误' });
    }

    res.json({ 
        success: true, 
        member: {
            id: member.id,
            name: member.name,
            memberId: member.memberId
        }
    });
});

// ===== 提交测评结果 =====
server.post('/api/results', (req, res) => {
    const db = router.db;
    const result = {
        id: Date.now().toString(),
        ...req.body,
        submittedAt: new Date().toISOString()
    };

    db.get('results').push(result).write();
    res.json({ success: true, resultId: result.id });
});

// ===== 后台管理验证 =====
server.post('/api/admin/verify', (req, res) => {
    const { password } = req.body;
    // 修改这里换成你的后台密码
    if (password === 'Luke2024!') {
        res.json({ success: true });
    } else {
        res.status(403).json({ error: '密码错误' });
    }
});

// 使用 /api 前缀
server.use('/api', router);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log('✅ 睿观生涯教练会员系统已启动');
    console.log('📱 访问地址：http://localhost:' + PORT);
    console.log('📊 后台管理：http://localhost:' + PORT + '/admin.html');
});
