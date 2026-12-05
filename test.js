require("dotenv").config({ path: "./config.env" });
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
    process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);

async function test() {
    try {
        await client.connect();
        const lessons = await client.db("afterschool").collection("lesson").find({}).toArray();
        console.log("Connected. Lessons found: " + lessons.length);
    } catch (err) {
        console.log("Connection failed: " + err.message);
    } finally {
        await client.close();
    }
}
test();