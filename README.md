# Plot Twist — a life sim made for Margaux

A Sims-style life game set in the make-believe town of Willow Bay. Margaux walks her character around a top-down 2D world: her bedroom, a town map, and each building as a room. She walks up to things (her desk, the bed, Theo at the comic shop, the stage) to see what she can do there. Tap to walk on a phone; arrow keys or WASD on a laptop.

She starts on her 15th birthday and can:

- 🎭 **Star of the Stage**: join Drama Club, audition for *Comet Girl: The Musical*, rehearse, and perform on Opening Night
- 🦸 **Published Comic Artist**: fill a sketchbook, design an original superhero, write and draw Issue #1, print it, and sell it at Comic Con
- 🚗 **Learner's License**: take Driver Ed, pass a practice Class E exam using Florida rules, then log 50 hours (10 at night) driving with Mom

It also has needs, skills, friends, school grades, money and room upgrades.

## How saving works
- **On the device:** the game saves automatically after every action.
- **In the cloud:** turn this on under **Me → Turn on cloud save** with a player name and a 4–6 digit PIN. After that, the game backs itself up every time she goes to sleep in the game. To keep playing on another device, open the site there and choose **Load cloud save**.
- **Backup file:** use **Me → Download save file** or **Import save file**.

## Files
- `index.html`, `style.css`, `game.js`: the game (plain JavaScript, no build step)
- `api/save.js`: the cloud-save endpoint (a Vercel serverless function that stores saves in Upstash Redis)

## Deploying (Vercel)
1. Import this repo into Vercel. There's no framework and no build command to set.
2. Go to **Storage → Create Database → Upstash for Redis** (the free tier is plenty) and connect it to this project. That adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` environment variables.
3. Redeploy so the function can see the new variables.

Until a database is connected, the game still works; cloud save just shows a "not set up yet" message.
