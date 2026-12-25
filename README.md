# Mini RPG Battleground ⚔️🔥💧🌍
Build, select, and battle your characters to see who wins!  
A rudimentary proof of concept of a text-based, turn based, battle system, built with web development tools.  
*A.K.A*, the three primary languages:
- HTML + Bootstrap styling
- CSS for extra color _coding_
- JavaScript, the *brain*, the *mastermind*, for the mechanics (using ES modules)  

Alongside that, there exist these helpful **🌟modules🌟**:
- **Express.js**, the *helper*, the **middle**man, that guides http request routing
- **Prisma** <sup>(with support from MySQL)</sup>, the *memory*, the *gatekeeper*, to the **data** of the website
- **bcrypt** : *obscures* passwords before they're saved
- **jsonwebtoken** : keeps tracks of logged in users by *tokens*
- **express-rate-limit** : guards login and registration from *spam*
- **Multer** : handles profile picture *uploads*
- **Nodemailer** : sends the *welcome email*
- **CORS** : lets the frontend talk to the server
- **dotenv** : keeps secrets in the `.env` file
- **Nodemon** : restarts the server while you code

##### *[(Skip to the chase, how do I run this?)](#how-to-play)*
## It includes:
- [Accounts](#accounts) 🔑
- [Battle Console](#battle-console-top) 🖥️
- [Battle Selector](#battle-selector-left)🖱️
- - [Add Characters](#add-characters)🙎
- [Character List](#character-list-right)📃
--- 
# **DETAILS**

### **Accounts**
---
You can look around and battle **without an account**. To make your own characters, press **Register** at the top (email and a password of at least 8 characters), or **Login** if you already have one.

Once you're in, you'll see your email with your **ID** in brackets. Click your profile picture to:
- **Change Profile Picture** (JPG, PNG or WEBP, up to 2 MB)
- **Log Out**

**Why make an account?** You get your very own characters and can...
- **Add** new fighters to the arena
- **Edit** the ones you've made
- **Delete** them when their time is up

Only *you* can change your characters. Everyone else can still pick them for a battle.

---

### **Battle Console (TOP)**
```
    [SYSTEM] Report system wide events
    [TURN] Or observe turn actions
    [BARS] Watch the health bar dynamically changes as the battle moves on
    [VICTORY] Look at who's the winner!
```
---
### **Battle Selector (LEFT)**
---
Pick the allies or enemies you wish to put against one another. 
#### Want to see...
- Who's stronger?
- How many can your ally take on? (individually)
- Who has the best advantage? 

**Elemental advantage:** Fire > Earth > Water > Fire (+20% attack).  
Press **Reset Battleground** to restore both fighters' health bars.

> *"I have my own character, can I add them?"*
> \- you

Well fear not!  
You can also...
### **Add Characters** <sup><sup>!!!LOGGED IN USER EXCLUSIVE!!!</sup></sup>
---
If you have **logged in first**, then press the add character button and look down!  
**You can tweak:**
- Character name
- Alignment
- Elemental Advantage
- Health Points
- Attack Power  

*Unsure/Unconfident with your character?*  
Here let me give you an example!
- Name:         Adjak
- Type:    Ally
- Element:      Water
- Health:       150
- Attack:       20

*Still unsure about your characters?*  
Don't worry, have some **premade characters**<sub> "made specially for you" - The Admin</sub> , in the...

### **Character List (RIGHT)**
---
But you aren't only able to *see* the list of characters, you can also:
- **`Filter`** : them by their type <sub>(no segregation intended)</sub>
- **`Select`** : which one to face each other
- **`Edit`** : the character traits to your liking <sub>(owners only)</sub>
- **`Delete`** : a character if necessary <sub>(owners only, they go to a happy lil farm, I promise)</sub>

Each character has an **Owner** badge. If the number matches the ID beside your email, it's yours.  

Your changes are saved to the database right away. Press **Sync from Server** to reload the list.

# How To **PLAY**
## Getting Started 🚀

Eager to jump into the **Mini RPG Battle Arena**? Follow these quick steps to get the database, backend server, and frontend all running together!

### 1. Install Dependencies
Clone this repository, open the project folder in your terminal, and install everything you need:
```bash
npm install
```

### 2. Fire Up MySQL (XAMPP) & Create the Database
1. Open **XAMPP Control Panel** and hit **Start** on both **Apache** and **MySQL**.
2. Head over to `http://localhost/phpmyadmin` in your browser and create a fresh empty database named **`mini_rpg_db`**.

### 3. Set Up Your `.env` File
Duplicate `.env.example`, rename it to `.env`, and make sure your MySQL connection string matches your local setup:
```env
PORT=3000
DATABASE_URL="mysql://root:@localhost:3306/mini_rpg_db"
JWT_SECRET="replace_with_a_long_random_string"
JWT_EXPIRES_IN="1h"
ADMIN_PASSWORD="replace_with_a_strong_password"
SMTP_HOST="sandbox.smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_USER="your_sandbox_username"
SMTP_PASS="your_sandbox_password"
MAIL_FROM="Mini RPG Battle Arena <no-reply@miniarena.local>"
```
*(If your XAMPP MySQL `root` user has a password, just pop it in right after `root:`.)*

- **JWT secret:** generate one with `node -p "require('crypto').randomBytes(48).toString('hex')"`
- **Welcome email:** copy the SMTP details from your Mailtrap Sandbox. Without them, registering still works, only the email is skipped.

### 4. Migrate & Seed the Database
Let Prisma build your tables and populate the arena with starter characters and types (4 Character Types + 20 Fighters, and creates The Admin):
```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```
**NOTE:** The starter characters belong to The Admin. Log in as `admin@miniarena.local` with your `ADMIN_PASSWORD` to edit them.

### 5. Start the Backend Server
Spin up the Express server in development mode (it'll auto-restart whenever you tweak the code):
```bash
npm run dev
```
Once you see `Server running at http://localhost:3000`, your API is live!

### 6. Launch the Frontend
1. Open the **`frontend`** folder in **Visual Studio Code**.
2. Right-click `index.html` and choose **Open with Live Server**.
3. Keep the backend terminal running in the background while you register, create, and battle!

### 7. (Optional) Test Endpoints with Postman
Want to poke around the raw API first? Open **Postman**, click **Import**, and load **`postman_collection.json`** from the project root. It covers `/api/auth`, `/api/fighters` and `/api/types`, including the error cases! Changing character types needs The Admin's token.  


That's it, you're **golden**!!!

# `Finally :`
The code is **free** for anyone to modify or tweak, it is complete with partial comments to improve comprehensibility  
Let's keep the spirit to inspire future programmer and creatives at work!  
Sincerely,  
\- Jharsen "jhen" Haryanto - Class 9 TPM BE