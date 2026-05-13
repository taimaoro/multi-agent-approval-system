const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(cors());
app.use(express.json());

const agents = {
    FlowAnalysisAgent(data) {
        return {
            flowType: '采购审批',
            nodes: ['申请', '部门审批', '财务审批', '结束'],
            riskLevel: 'low'
        };
    },

    PermissionAgent(flow) {
        return {
            roles: ['员工', '部门经理', '财务'],
            canEdit: true
        };
    },

    FormGeneratorAgent(flow) {
        return {
            fields: [
                { label: '申请人', type: 'text' },
                { label: '金额', type: 'number' },
                { label: '原因', type: 'textarea' }
            ]
        };
    },

    NotificationAgent() {
        return {
            sms: true,
            email: true
        };
    },

    RecoveryAgent() {
        return {
            rollback: true,
            retry: true
        };
    }
};

app.post('/api/flow/create', (req, res) => {

    const reqData = req.body;

    const flow = agents.FlowAnalysisAgent(reqData);

    const permission = agents.PermissionAgent(flow);

    const form = agents.FormGeneratorAgent(flow);

    const notification = agents.NotificationAgent();

    const recovery = agents.RecoveryAgent();

    const result = {
        success: true,
        data: {
            flow,
            permission,
            form,
            notification,
            recovery
        }
    };

    io.emit('flow-update', result);

    res.json(result);
});

io.on('connection', socket => {
    console.log('客户端连接');
});

server.listen(3000, () => {
    console.log('服务启动: http://localhost:3000');
});