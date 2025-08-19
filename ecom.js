// server.js - All in One E-commerce Store

const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const session = require("express-session");

const app = express();
const db = new sqlite3.Database(":memory:"); // in-memory DB for demo

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
  secret: "secretkey",
  resave: false,
  saveUninitialized: true
}));

// Initialize DB tables
db.serialize(() => {
  db.run(`CREATE TABLE users(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
  )`);
  db.run(`CREATE TABLE products(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      price REAL,
      description TEXT
  )`);
  db.run(`CREATE TABLE orders(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      items TEXT,
      total REAL,
      FOREIGN KEY(userId) REFERENCES users(id)
  )`);

  // Insert sample products
  const stmt = db.prepare("INSERT INTO products(name, price, description) VALUES(?,?,?)");
  stmt.run("Laptop", 55000, "Powerful laptop with 16GB RAM");
  stmt.run("Phone", 20000, "Smartphone with great camera");
  stmt.run("Headphones", 2500, "Noise-cancelling headphones");
  stmt.finalize();
});

// ----------------- FRONTEND ROUTES -----------------
const htmlHeader = `
<!DOCTYPE html><html><head>
<title>E-commerce</title>
<style>
body{font-family:Arial;margin:20px;background:#f4f4f4}
h1{color:#333}
a{color:blue;text-decoration:none;margin:5px}
.container{background:white;padding:15px;margin:10px;border-radius:10px}
button{padding:6px 12px;margin:5px}
</style>
</head><body>
<h1>Simple E-commerce Store</h1>
<nav>
  <a href="/">Home</a>
  <a href="/cart">Cart</a>
  <a href="/login">Login</a>
  <a href="/register">Register</a>
</nav><hr>
`;

const htmlFooter = "</body></html>";

// Home - Product listing
app.get("/", (req, res) => {
  db.all("SELECT * FROM products", (err, products) => {
    let content = "<h2>Products</h2>";
    products.forEach(p => {
      content += `<div class="container">
        <h3>${p.name}</h3>
        <p>Price: ₹${p.price}</p>
        <a href="/product/${p.id}">View Details</a>
      </div>`;
    });
    res.send(htmlHeader + content + htmlFooter);
  });
});

// Product details
app.get("/product/:id", (req, res) => {
  db.get("SELECT * FROM products WHERE id=?", [req.params.id], (err, p) => {
    if(!p) return res.send("Product not found");
    let content = `<div class="container">
      <h2>${p.name}</h2>
      <p>${p.description}</p>
      <p>Price: ₹${p.price}</p>
      <form method="POST" action="/cart/add">
        <input type="hidden" name="id" value="${p.id}">
        <input type="hidden" name="name" value="${p.name}">
        <input type="hidden" name="price" value="${p.price}">
        <button type="submit">Add to Cart</button>
      </form>
    </div>`;
    res.send(htmlHeader + content + htmlFooter);
  });
});

// Register
app.get("/register", (req, res) => {
  res.send(htmlHeader + `
    <h2>Register</h2>
    <form method="POST" action="/register">
      <input name="username" placeholder="Username" required><br>
      <input type="password" name="password" placeholder="Password" required><br>
      <button type="submit">Register</button>
    </form>
  ` + htmlFooter);
});

app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  db.run("INSERT INTO users(username,password) VALUES(?,?)", [username, hashed], (err) => {
    if(err) return res.send("User already exists");
    res.redirect("/login");
  });
});

// Login
app.get("/login", (req, res) => {
  res.send(htmlHeader + `
    <h2>Login</h2>
    <form method="POST" action="/login">
      <input name="username" placeholder="Username" required><br>
      <input type="password" name="password" placeholder="Password" required><br>
      <button type="submit">Login</button>
    </form>
  ` + htmlFooter);
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username=?", [username], async (err, user) => {
    if(!user) return res.send("Invalid username");
    const match = await bcrypt.compare(password, user.password);
    if(!match) return res.send("Invalid password");
    req.session.userId = user.id;
    res.redirect("/");
  });
});

// Cart
app.get("/cart", (req, res) => {
  if(!req.session.cart) req.session.cart = [];
  let content = "<h2>Your Cart</h2>";
  if(req.session.cart.length === 0) {
    content += "<p>Cart is empty</p>";
  } else {
    let total = 0;
    req.session.cart.forEach(item => {
      total += item.price;
      content += `<div class="container">
        ${item.name} - ₹${item.price}
      </div>`;
    });
    content += `<p><b>Total: ₹${total}</b></p>
    <form method="POST" action="/order">
      <button type="submit">Place Order</button>
    </form>`;
  }
  res.send(htmlHeader + content + htmlFooter);
});

app.post("/cart/add", (req, res) => {
  if(!req.session.cart) req.session.cart = [];
  req.session.cart.push({ id: req.body.id, name: req.body.name, price: parseFloat(req.body.price) });
  res.redirect("/cart");
});

// Place order
app.post("/order", (req, res) => {
  if(!req.session.userId) return res.send("Login required to place order");
  if(!req.session.cart || req.session.cart.length === 0) return res.send("Cart empty");
  const total = req.session.cart.reduce((sum, item) => sum + item.price, 0);
  db.run("INSERT INTO orders(userId, items, total) VALUES(?,?,?)",
    [req.session.userId, JSON.stringify(req.session.cart), total],
    function(err){
      if(err) return res.send("Order failed");
      req.session.cart = [];
      res.send(htmlHeader + <h2>Order placed successfully! Order ID: ${this.lastID}</h2> + htmlFooter);
    });
});

// ----------------- START SERVER -----------------
app.listen(3000, () => console.log("✅ E-commerce running at http://localhost:3000"));