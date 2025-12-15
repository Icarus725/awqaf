# Hosting Awqaf System on Google Cloud Platform (GCP)

Since this application uses **SQLite** (a file-based database), the most reliable way to host it on Google Cloud without changing your code to PostgreSQL is using a **Google Compute Engine (VM)**.

This approach gives you a virtual server that behaves exactly like your local machine, ensuring your database (`dev.db`) is stored safely on a persistent disk.

---

## Step 1: Create a VM Instance
1. Go to the **Google Cloud Console** (console.cloud.google.com).
2. Navigate to **Compute Engine** > **VM instances**.
3. Click **"Create Instance"**.
4. **Name**: `awqaf-system`
5. **Region**: Choose the closest to Egypt (e.g., `me-west1` in Tel Aviv or `europe-west1` in Belgium).
6. **Machine Type**: `e2-medium` (2 vCPU, 4GB memory) is recommended for production.
7. **Boot Disk**: 
   - Change to **Ubuntu 22.04 LTS**.
   - Size: **20 GB** Standard persistent disk.
8. **Firewall**: Check **Allow HTTP traffic** and **Allow HTTPS traffic**.
9. Click **Create**.

---

## Step 2: Prepare the Server
Once the instance is running, click the **SSH** button next to it in the console to open a terminal window.

Run the following commands to install Node.js and other tools:

```bash
# 1. Update system
sudo apt update && sudo apt upgrade -y

# 2. Install Node.js 18 (LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Install Git and Process Manager (PM2)
sudo apt install -y git
sudo npm install -g pm2
```

---

## Step 3: Deploy the Code
You need to move your project files to the server. You can use Git (GitHub/GitLab) or upload directly.

### Option A: Using Git (Recommended)
1. Push your code to a private GitHub repository.
2. On the VM:
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
```

### Option B: Direct Upload
If you don't use Git, you can zip your project (excluding `node_modules` and `.next`) and upload it using the "Upload File" button in the SSH window, then unzip it:
```bash
sudo apt install unzip
unzip project.zip
cd project
```

---

## Step 4: Install & Build
Inside your project folder on the VM:

```bash
# 1. Install dependencies
npm install

# 2. Generate Database Client
npx prisma generate

# 3. Push Database Schema (Creates the dev.db file)
npx prisma db push

# 4. Build the Next.js application
npm run build
```

---

## Step 5: Run with PM2 (Production Mode)

We have configured a custom `server.js` to handle Google Cloud Run's port requirements automatically.

```bash
# Start the app (uses server.js and defaults to port 8080)
pm2 start npm --name "awqaf-app" -- start

# Save the configuration so it starts on reboot
pm2 save
pm2 startup
```
*(Run the command output by `pm2 startup` if prompted)*

---

## Step 6: Expose to the Web (Port 80)
By default, Next.js runs on port 3000, but web browsers use port 80. We use `iptables` to forward traffic.

```bash
sudo iptables -t nat -A PREROUTING -p tcp --dport 80 -j REDIRECT --to-port 8080
```
*Note: For a more advanced setup, you can install Nginx as a reverse proxy, but the above command is sufficient for internal tools.*

---

## Accessing the System
1. Go back to the **Compute Engine** list.
2. Find the **External IP** of your VM.
3. Open `http://YOUR_EXTERNAL_IP` in your browser.

Your system is now live!

---

## Important: Backups
Since your data lives in `dev.db` on this VM, you should back it up regularly.
**Simple Backup Command:**
```bash
# Download the db file to your local machine (run this from your LOCAL terminal, not the VM)
gcloud compute scp user@awqaf-system:~/path/to/project/prisma/dev.db ./backup_dev.db
```
