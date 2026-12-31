const { start } = require('../app');
start().catch(error => {
  console.error('Unable to start server:', error.message);
  process.exitCode = 1;
});
