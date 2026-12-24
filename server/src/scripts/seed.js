import bcrypt from "bcryptjs";
import { loadEnv } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Errand } from "../models/Errand.js";
import { Review } from "../models/Review.js";
import { toGeoPoint } from "../utils/location.js";

async function seed() {
  const env = loadEnv();
  if (!env.allowSeed) {
    console.error("[Seed] Refusing to run: ALLOW_SEED must be set to true.");
    process.exit(1);
  }
  if (env.isProd && !process.env.CONFIRM_DEMO_SEED) {
    console.error("[Seed] Refusing to run in production without CONFIRM_DEMO_SEED.");
    process.exit(1);
  }

  await connectDB(env.mongodbUri);
  await Promise.all([User.init(), Errand.init(), Review.init()]);

  const demoPassword = process.env.DEMO_PASSWORD || "DemoPass-2026!";
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  const usersSpec = [
    {
      name: "Aarav Requester",
      email: "requester@campus.test",
      communityId: "campus-demo",
      role: "MEMBER",
      bio: "Computer science student who often forgets calculators.",
    },
    {
      name: "Bhavna Helper",
      email: "helper@campus.test",
      communityId: "campus-demo",
      role: "MEMBER",
      bio: "Happy to help around the library and north gate.",
    },
    {
      name: "Chirag Member",
      email: "member@campus.test",
      communityId: "campus-demo",
      role: "MEMBER",
      bio: "Usually around the sports complex in the evenings.",
    },
    {
      name: "Divya Residency",
      email: "divya@residency.test",
      communityId: "residency-demo",
      role: "MEMBER",
      bio: "Block B resident.",
    },
    {
      name: "Esha Admin",
      email: "admin@campus.test",
      communityId: "campus-demo",
      role: "ADMIN",
      bio: "Campus board moderator.",
    },
  ];

  const users = {};
  for (const spec of usersSpec) {
    const doc = await User.findOneAndUpdate(
      { email: spec.email },
      {
        $setOnInsert: {
          ...spec,
          passwordHash,
        },
      },
      { upsert: true, new: true }
    );
    users[spec.email] = doc;
  }

  const existingCount = await Errand.countDocuments();
  if (existingCount === 0) {
    const aarav = users["requester@campus.test"];
    const bhavna = users["helper@campus.test"];
    const chirag = users["member@campus.test"];
    const divya = users["divya@residency.test"];

    const now = new Date();
    const errands = await Errand.insertMany([
      {
        requesterId: aarav._id,
        communityId: "campus-demo",
        title: "Borrow a scientific calculator for afternoon quiz",
        description: "Need a basic non-graphing calculator for 2 hours. Will return right after class.",
        category: "BORROW",
        areaLabel: "Main Library Entrance",
        location: toGeoPoint({ lat: 31.25, lng: 75.70 }),
        status: "OPEN",
      },
      {
        requesterId: chirag._id,
        communityId: "campus-demo",
        title: "Share a cab to the railway station at 6 PM",
        description: "Heading to the station around 6 PM with one backpack. Looking to split fare.",
        category: "TRANSPORT",
        areaLabel: "Campus North Gate",
        location: toGeoPoint({ lat: 31.26, lng: 75.71 }),
        status: "OPEN",
      },
      {
        requesterId: aarav._id,
        communityId: "campus-demo",
        title: "Pick up two notebooks from campus stationery",
        description: "Stuck in lab until 5 PM. Need two ruled A4 notebooks from the stationery kiosk.",
        category: "CAMPUS",
        areaLabel: "Academic Block C Lobby",
        location: toGeoPoint({ lat: 31.25, lng: 75.70 }),
        status: "OPEN",
      },
      {
        requesterId: bhavna._id,
        communityId: "campus-demo",
        title: "Collect parcel from main gate security desk",
        description: "Small book parcel arrived at the main gate; I am off-campus until evening.",
        category: "DELIVERY",
        areaLabel: "Main Gate Security Desk",
        status: "OPEN",
      },
      {
        requesterId: chirag._id,
        communityId: "campus-demo",
        title: "Grab milk and bread on your grocery run",
        description: "If anyone is visiting the campus mart, could you pick up 1L milk and a loaf of bread?",
        category: "GROCERIES",
        areaLabel: "Hostel 3 Common Room",
        location: toGeoPoint({ lat: 31.28, lng: 75.73 }),
        status: "OPEN",
      },
      {
        requesterId: aarav._id,
        communityId: "campus-demo",
        title: "Help carry projector stand to auditorium",
        description: "Need an extra pair of hands for 10 minutes to move a tripod and speaker stand.",
        category: "OTHER",
        areaLabel: "Student Activity Center",
        status: "OPEN",
      },
      {
        requesterId: aarav._id,
        helperId: bhavna._id,
        communityId: "campus-demo",
        title: "Return two library books before 4 PM",
        description: "Books are ready in a tote bag at the cafeteria.",
        category: "CAMPUS",
        areaLabel: "Central Cafeteria",
        status: "IN_PROGRESS",
        acceptedAt: now,
        requesterNote: "I am sitting near the window counter.",
        helperNote: "On my way there in 5 minutes!",
      },
      {
        requesterId: chirag._id,
        helperId: bhavna._id,
        communityId: "campus-demo",
        title: "Drop off lab printout at Block B",
        description: "Printed assignment needs to be placed in the submission tray.",
        category: "CAMPUS",
        areaLabel: "Block B Reception",
        status: "COMPLETED",
        acceptedAt: new Date(now.getTime() - 7200_000),
        markedDoneAt: new Date(now.getTime() - 3600_000),
        completedAt: new Date(now.getTime() - 1800_000),
      },
      {
        requesterId: divya._id,
        communityId: "residency-demo",
        title: "Borrow a Phillips screwdriver for 15 minutes",
        description: "Need to tighten a loose cabinet hinge in Block B.",
        category: "BORROW",
        areaLabel: "Residency Block B Lobby",
        location: toGeoPoint({ lat: 31.30, lng: 75.75 }),
        status: "OPEN",
      },
    ]);

    const completedErrand = errands.find((e) => e.status === "COMPLETED");
    if (completedErrand) {
      await Review.create({
        errandId: completedErrand._id,
        reviewerId: chirag._id,
        revieweeId: bhavna._id,
        communityId: "campus-demo",
        rating: 5,
        comment: "Super quick and helpful!",
      });
    }
  }

  console.log("[Seed] Demo users and errands ready.");
  console.log(`[Seed] Demo accounts password: ${demoPassword}`);
  await disconnectDB();
}

seed().catch((err) => {
  console.error("[Seed] Failed:", err);
  process.exit(1);
});
