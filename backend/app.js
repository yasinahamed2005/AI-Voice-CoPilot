require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { connectDatabase, seedDatabase } = require('./src/config/database');
const { createServer } = require('./src/config/server');
const { requestLogger } = require('./src/middleware/logger');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const authRoutes = require('./src/routes/auth.routes');
const customerRoutes = require('./src/routes/customer.routes');
const callRoutes = require('./src/routes/call.routes');
const aiRoutes = require('./src/routes/ai.routes');
const crmRoutes = require('./src/routes/crm.routes');
const summaryRoutes = require('./src/routes/summary.routes');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ai-voice-co-pilot-backend',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/summary', summaryRoutes);

app.use(notFound);
app.use(errorHandler);

const server = createServer(app);

async function start() {
  const connection = await connectDatabase();
  const seedResult = await seedDatabase();
  const port = process.env.PORT || 5000;
  const host = process.env.HOST || '0.0.0.0';

  server.listen(port, host, () => {
    console.log(`AI Voice Co-Pilot backend listening on http://${host}:${port}`);
    console.log(`Database mode: ${connection.mode}`);
    console.log(`Seed status: ${seedResult.seeded ? 'seeded' : seedResult.reason}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Failed to start backend', error);
    process.exit(1);
  });
}

module.exports = { app, server };
