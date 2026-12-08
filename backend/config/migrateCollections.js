const mongoose = require("mongoose");

const COLLECTIONS = [
  { legacy: "users", exact: "User" },
  { legacy: "doctors", exact: "Doctor" },
  { legacy: "appointments", exact: "Appointment" },
];

async function migrateCollections() {
  const database = mongoose.connection.db;
  if (!database) throw new Error("MongoDB must be connected before migration.");

  for (const { legacy, exact } of COLLECTIONS) {
    const collectionNames = new Set(
      (await database.listCollections({}, { nameOnly: true }).toArray()).map(
        ({ name }) => name,
      ),
    );
    if (!collectionNames.has(legacy)) continue;

    const legacyCollection = database.collection(legacy);
    if (!collectionNames.has(exact)) {
      try {
        await legacyCollection.rename(exact);
        console.log(`Renamed MongoDB collection ${legacy} to ${exact}.`);
        continue;
      } catch (error) {
        if (error.code !== 48) throw error;
      }
    }

    const records = await legacyCollection.find({}).toArray();
    const exactCollection = database.collection(exact);
    for (const record of records) {
      await exactCollection.replaceOne({ _id: record._id }, record, {
        upsert: true,
      });
    }
    await legacyCollection.drop();
    console.log(
      `Merged ${records.length} records from ${legacy} into ${exact}.`,
    );
  }
}

module.exports = migrateCollections;
