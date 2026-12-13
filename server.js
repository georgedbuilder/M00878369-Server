require("dotenv").config({ path: "./config.env" });
var express = require("express");
var cors = require("cors");
var path = require("path");
var { MongoClient, ObjectId } = require("mongodb");
var app = express();

app.use(cors());
app.use(express.json());

app.use(function (request, response, next) {
    console.log(new Date().toISOString() + " " + request.method + " " + request.url);
    next();
});

var uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
    process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
var client = new MongoClient(uri);
var db;

var imagePath = path.resolve(__dirname, "images");
app.use("/images", express.static(imagePath));
app.use("/images", function (request, response) {
    response.status(404).send("Image not found");
});

app.get("/lessons", async function (request, response) {
    try {
        var results = await db.collection("lesson").find({}).toArray();
        response.json(results);
    } catch (err) {
        console.log("GET /lessons failed: " + err.message);
        response.status(500).json({ error: "Could not load lessons" });
    }
});

app.post("/orders", async function (request, response) {
    try {
        var order = request.body;
        if (!order.name || !order.phone || !Array.isArray(order.lessonIDs) || order.lessonIDs.length === 0) {
            return response.status(400).json({ error: "Order needs name, phone and lessonIDs" });
        }
        var result = await db.collection("order").insertOne(order);
        response.json(result);
    } catch (err) {
        console.log("POST /orders failed: " + err.message);
        response.status(500).json({ error: "Could not save order" });
    }
});

app.put("/lessons/:id", async function (request, response) {
    try {
        var query = { _id: new ObjectId(request.params.id) };
        var updates = { $set: request.body };
        var result = await db.collection("lesson").updateOne(query, updates);
        response.json(result);
    } catch (err) {
        console.log("PUT /lessons failed: " + err.message);
        response.status(500).json({ error: "Could not update lesson" });
    }
});

app.get("/enrolment/:lessonid", async function (request, response) {
    try {
        var lessonId = Number(request.params.lessonid);
        if (Number.isNaN(lessonId)) {
            return response.status(400).json({ error: "Lesson id must be a number" });
        }
        var orders = await db.collection("order").find({}).toArray();
        var total = 0;
        orders.forEach(function (order) {
            (order.lessonIDs || []).forEach(function (id) {
                if (id === lessonId) {
                    total++;
                }
            });
        });
        response.json({ lessonId: lessonId, enrolment: total });
    } catch (err) {
        console.log("GET /enrolment failed: " + err.message);
        response.status(500).json({ error: "Could not count enrolment" });
    }
});

app.use(function (request, response) {
    response.status(404).send("Page not found");
});

async function start() {
    await client.connect();
    db = client.db("afterschool");
    console.log("Connected to MongoDB");
    var port = process.env.PORT || 3000;
    app.listen(port, function () {
        console.log("App started on port " + port);
    });
}
start();