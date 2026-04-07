const { MongoClient } = require("mongodb")
const bcrypt = require("bcryptjs")
require("dotenv").config({ path: "../backend/.env" })

async function createHQAdmin(){

  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/drug-jeet"

  const client = new MongoClient(uri)

  try{

    await client.connect()

    console.log("✅ Connected to MongoDB")

    const db = client.db()

    const users = db.collection("users")

    // Delete old admin if exists
    const existing = await users.findOne({ role: "hq_admin" })

    if(existing){
      await users.deleteOne({ role: "hq_admin" })
      console.log("🗑️ Old HQ Admin deleted")
    }

    // Create new admin
    const hashedPassword = await bcrypt.hash("Admin@DrugShield2024",10)

    const admin = {

      loginId:"HQ-ADMIN-001",
      email:"admin@drugshield.gov.in",
      password:hashedPassword,
      role:"hq_admin",
      name:"HQ Administrator",
      phone:"011-00000000",
      isActive:true,
      createdAt:new Date(),
      updatedAt:new Date()

    }

    await users.insertOne(admin)

    console.log("\n✅ HQ Admin created successfully!")
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    console.log("Login ID :", admin.loginId)
    console.log("Password :", "Admin@DrugShield2024")
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

  }
  catch(error){

    console.error("❌ Error creating HQ Admin:",error)

  }
  finally{

    await client.close()

  }

}

createHQAdmin()