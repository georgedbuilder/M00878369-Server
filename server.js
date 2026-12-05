var express = require("express");
var cors = require("cors");
var path = require("path");
var app = express();

app.use(cors());
app.use(express.json());

app.use(function (request, response, next) {
    console.log(new Date().toISOString() + " " + request.method + " " + request.url);
    next();
});

var imagePath = path.resolve(__dirname, "images");
app.use("/images", express.static(imagePath));
app.use("/images", function (request, response) {
    response.status(404).send("Image not found");
});

var lessons = [
    { id: 1001, topic: "Maths", location: "Curepipe", price: 500, space: 5, icon: "fa fa-calculator" },
    { id: 1002, topic: "Football", location: "Rose Hill", price: 300, space: 5, icon: "fa fa-futbol-o" },
    { id: 1003, topic: "Music", location: "Port Louis", price: 700, space: 5, icon: "fa fa-music" }
];

app.get("/lessons", function (request, response) {
    response.json(lessons);
});

app.use(function (request, response) {
    response.status(404).send("Page not found");
});

var port = process.env.PORT || 3000;
app.listen(port, function () {
    console.log("App started on port " + port);
});