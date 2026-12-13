const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
app.use(express.json());

const pool = mysql.createPool({
host: "localhost",
  user: "root",
  password: "",
 waitForConnections: true,
  connectionLimit: 10
});

async function go() {
await pool.execute("CREATE DATABASE IF NOT EXISTS store");

  await pool.execute(
 "CREATE TABLE IF NOT EXISTS store.Suppliers (SupplierID INT PRIMARY KEY AUTO_INCREMENT, SupplierName VARCHAR(100), ContactNumber VARCHAR(50))"
  );

  await pool.execute(
  "CREATE TABLE IF NOT EXISTS store.Products (ProductID INT PRIMARY KEY AUTO_INCREMENT, ProductName VARCHAR(100), Price DECIMAL(10,2), StockQuantity INT, SupplierID INT, FOREIGN KEY (SupplierID) REFERENCES store.Suppliers(SupplierID))"
  );

  await pool.execute(
    "CREATE TABLE IF NOT EXISTS store.Sales (SaleID INT PRIMARY KEY AUTO_INCREMENT, ProductID INT, QuantitySold INT, SaleDate DATE, FOREIGN KEY (ProductID) REFERENCES store.Products(ProductID))"
  );
}


app.post("/products", async (req, res) => {
  const b = req.body;
  const [r] = await pool.execute(
    "INSERT INTO store.Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
[b.ProductName, b.Price, b.StockQuantity, b.SupplierID]
  );
  res.json({ message: "product added", id: r.insertId });
});

app.get("/products", async (req, res) => {
  const [r] = await pool.execute("SELECT * FROM store.Products");
  res.json(r);
});

app.get("/products/:id", async (req, res) => {
  const [r] = await pool.execute(
    "SELECT * FROM store.Products WHERE ProductID = ?",
 [req.params.id]
  );
  res.json(r);
});

app.put("/products/:id", async (req, res) => {
  const b = req.body;
  await pool.execute(
    "UPDATE store.Products SET ProductName = ?, Price = ?, StockQuantity = ?, SupplierID = ? WHERE ProductID = ?",
  [b.ProductName, b.Price, b.StockQuantity, b.SupplierID, req.params.id]
  );
  res.send("product updated");
});

app.delete("/products/:id", async (req, res) => {
  await pool.execute("DELETE FROM store.Products WHERE ProductID = ?", [
 req.params.id
  ]);
  res.send("product deleted");
});

app.post("/suppliers", async (req, res) => {
  const b = req.body;
  await pool.execute(
"INSERT INTO store.Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
 [b.SupplierName, b.ContactNumber]
  );
  res.send("supplier added");
});

app.get("/suppliers", async (req, res) => {
  const [r] = await pool.execute("SELECT * FROM store.Suppliers");
  res.json(r);
});

app.put("/suppliers/:id", async (req, res) => {
  const b = req.body;
  await pool.execute(
    "UPDATE store.Suppliers SET SupplierName = ?, ContactNumber = ? WHERE SupplierID = ?",
[b.SupplierName, b.ContactNumber, req.params.id]
  );
  res.send("supplier updated");
});

app.delete("/suppliers/:id", async (req, res) => {
  await pool.execute("DELETE FROM store.Suppliers WHERE SupplierID = ?", [
  req.params.id
  ]);
  res.send("supplier deleted");
});


app.post("/sales", async (req, res) => {
  const b = req.body;
  await pool.execute(
    "INSERT INTO store.Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
 [b.ProductID, b.QuantitySold, b.SaleDate]
  );
  res.send("sale added");
});

app.get("/sales", async (req, res) => {
  const [r] = await pool.execute("SELECT * FROM store.Sales");
 res.json(r);
});

app.get("/sales/:id", async (req, res) => {
  const [r] = await pool.execute(
"SELECT * FROM store.Sales WHERE ProductID = ?",
[req.params.id]
  );
  res.json(r);
});



app.post("/addcat", async (req, res) => {
 await pool.execute(
 "ALTER TABLE store.Products ADD COLUMN Category VARCHAR(50)"
  );
  res.send("category added");
});

app.delete("/dropcat", async (req, res) => {
  await pool.execute("ALTER TABLE store.Products DROP COLUMN Category");
  res.send("category removed");
});

app.put("/phone", async (req, res) => {
  await pool.execute(
 "ALTER TABLE store.Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)"
  );
  res.send("phone changed");
});

app.put("/notnull", async (req, res) => {
  await pool.execute(
"ALTER TABLE store.Products MODIFY COLUMN ProductName VARCHAR(100) NOT NULL"
  );
  res.send("not null added");
});

app.post("/init", async (req, res) => {
  await pool.execute(
 "INSERT INTO store.Suppliers (SupplierName, ContactNumber) VALUES ('FreshFoods', '01001234567')"
  );

  const [s] = await pool.execute(
    "SELECT SupplierID FROM store.Suppliers WHERE SupplierName = 'FreshFoods' LIMIT 1"
  );

  const id = s[0].SupplierID;

  await pool.execute(
    "INSERT INTO store.Products (ProductName, Price, StockQuantity, SupplierID) VALUES ('Milk', 15, 50, ?), ('Bread', 10, 30, ?), ('Eggs', 20, 40, ?)",
    [id, id, id]
  );

  const [m] = await pool.execute(
 "SELECT ProductID FROM store.Products WHERE ProductName = 'Milk' AND SupplierID = ? LIMIT 1",
    [id]
  );

  await pool.execute(
 "INSERT INTO store.Sales (ProductID, QuantitySold, SaleDate) VALUES (?, 2, '2025-05-20')",
[m[0].ProductID]
  );

  res.send("data added");
});



app.put("/bread", async (req, res) => {
  await pool.execute(
 "UPDATE store.Products SET Price = 25.00 WHERE ProductName = 'Bread'"
  );
  res.send("bread updated");
});

app.delete("/eggs", async (req, res) => {
  await pool.execute(
 "DELETE FROM store.Products WHERE ProductName = 'Eggs'"
  );
  res.send("eggs deleted");
});


app.get("/sold", async (req, res) => {
  const [r] = await pool.execute(
"SELECT Products.ProductName, IFNULL(SUM(Sales.QuantitySold), 0) AS TotalSold FROM store.Products LEFT JOIN store.Sales ON Products.ProductID = Sales.ProductID GROUP BY Products.ProductID, Products.ProductName"
  );
  res.json(r);
});

app.get("/maxstock", async (req, res) => {
 const [r] = await pool.execute(
"SELECT * FROM store.Products ORDER BY StockQuantity DESC LIMIT 1"
  );
  res.json(r);
});

app.get("/f", async (req, res) => {
const [r] = await pool.execute(
"SELECT * FROM store.Suppliers WHERE SupplierName LIKE 'F%'"
  );
  res.json(r);
});

app.get("/unsold", async (req, res) => {
const [r] = await pool.execute(
"SELECT Products.* FROM store.Products LEFT JOIN store.Sales ON Products.ProductID = Sales.ProductID WHERE Sales.SaleID IS NULL"
  );
  res.json(r);
});

app.get("/allsales", async (req, res) => {
  const [r] = await pool.execute(
"SELECT Products.ProductName, Sales.QuantitySold, Sales.SaleDate FROM store.Sales JOIN store.Products ON Sales.ProductID = Products.ProductID"
  );
  res.json(r);
});

go()
  .then(() => {
 app.listen(3000, () => {
console.log("server running on port 3000");
    });
  })
  .catch((e) => {
    console.log(e);
  });