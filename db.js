const sql = require("mssql");

const config = {
  user: "sa",
  password: "123456",
  database: "DoAn_Nhom4",
  server: "localhost",
  port: 1433,
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

module.exports = { sql, config };
