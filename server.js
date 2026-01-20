const express = require("express");
const path = require("path");
const { sql, config } = require("./db");

const app = express();
const PORT = 3000;
const HOST = "http://localhost:" + PORT;

/* ======================
   MIDDLEWARE
====================== */
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/* ======================
   CONNECT SQL SERVER
====================== */
sql.connect(config)
  .then(() => console.log("Connected SQL Server"))
  .catch(err => console.error("SQL connect error:", err));

/* ======================
   API KIỂM TRA KẾT NỐI
====================== */
app.get("/db-status", async (req, res) => {
  try {
    const result = await sql.query("SELECT DB_NAME() AS db");
    res.json({
      connected: true,
      database: result.recordset[0].db
    });
  } catch (err) {
    res.status(500).json({
      connected: false,
      error: err.message
    });
  }
});

/* ======================
   API LOAD USERS (CHECK)
====================== */
app.get("/users", async (req, res) => {
  const result = await sql.query(`
    SELECT id, username, fullname
    FROM users
  `);
  res.json(result.recordset);
});

/* ======================
   API LOAD ORDERS
====================== */
app.get("/orders", async (req, res) => {
  const result = await sql.query(`
    SELECT 
      order_id,
      user_id,
      created_at,
      payment_method_id,
      shipping,
      status,
      note,
      address,
      order_user,
      updated_at,
      transport
    FROM orders
    ORDER BY order_id DESC
  `);

  res.json(result.recordset);
});

app.get("/order-details", async (req, res) => {
  const result = await sql.query(`
    SELECT 
      od.order_id,
      od.Product_ID,
      od.Quantily,
      od.Price
    FROM order_detail od
    ORDER BY od.order_id DESC
  `);
  res.json(result.recordset);
});

app.get("/products", async (req, res) => {
  const result = await sql.query(`
    SELECT 
      Product_ID,
      Name,
      Quantily,
      Price
    FROM product
    ORDER BY Product_ID
  `);
  res.json(result.recordset);
});


/* ======================
   API EXEC STORED
====================== */
app.post("/exec/sp-create-order", async (req, res) => {
  try {
    const { user_id, payment_method_id, address, transport } = req.body;

    await new sql.Request()
      .input("user_id", sql.Int, user_id)
      .input("payment_method_id", sql.BigInt, payment_method_id)
      .input("address", sql.NVarChar(200), address)
      .input("transport", sql.NVarChar(100), transport)
      .execute("sp_CreateOrder_CheckUser");

    res.json({ success: true, message: "Tạo đơn hàng thành công" });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.originalError?.message || err.message
    });
  }
});

//Câu 2
app.post("/exec/sp-add-order-detail", async (req, res) => {
  try {
    const { order_id, product_id, quantity } = req.body;

    await new sql.Request()
      .input("order_id", sql.Int, order_id)
      .input("product_id", sql.Int, product_id)
      .input("quantity", sql.Int, quantity)
      .execute("sp_AddOrderDetail_CheckStock");

    res.json({
      success: true,
      message: "Thêm chi tiết đơn hàng thành công"
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.originalError?.message || err.message
    });
  }
});


/* ======================
   START SERVER
====================== */
app.listen(PORT, () => {
  console.log(`Server running at ${HOST}`);
  console.log(`👉 Open browser: ${HOST}`);
});
