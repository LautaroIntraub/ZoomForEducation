# Zoom SDK Setup Instructions

## Required Environment Variables

Create a `.env` file in the root directory (`C:\Users\franc\PF\zoom-sdk-ORT\.env`) with the following content:

\`\`\`
# Zoom SDK Credentials
# Get these from your Zoom Marketplace app: https://marketplace.zoom.us/
NEXT_PUBLIC_ZOOM_SDK_KEY=your_zoom_sdk_key_here
ZOOM_SDK_SECRET=your_zoom_sdk_secret_here

# Meeting Configuration
NEXT_PUBLIC_MEETING_NUMBER=85244380452
NEXT_PUBLIC_MEETING_PASSWORD=k0hy7g
NEXT_PUBLIC_USER_NAME=Alumno vigilado
NEXT_PUBLIC_USER_EMAIL=

# Server Configuration
PORT=4000

# Optional: Enable debug signature payload
DEBUG_SIGNATURE=1

# Webhook Configuration (optional)
ZOOM_WEBHOOK_SECRET_TOKEN=your_webhook_secret_token_here
\`\`\`

## How to Get Zoom SDK Credentials

1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Sign in with your Zoom account
3. Click "Develop" → "Build App"
4. Choose "SDK" → "Meeting SDK"
5. Fill in the required information
6. After creation, you'll get:
   - **SDK Key** (use as `NEXT_PUBLIC_ZOOM_SDK_KEY`)
   - **SDK Secret** (use as `ZOOM_SDK_SECRET`)

## Running the Application

1. **Start the authentication server:**
   \`\`\`bash
   npm run auth
   \`\`\`
   This should start the server on `http://localhost:4000`

2. **Start the Next.js application:**
   \`\`\`bash
   npm run dev
   \`\`\`
   This should start the app on `http://localhost:3000`

## Troubleshooting

- Make sure both servers are running
- Check that the `.env` file exists and has the correct credentials
- Verify that the Zoom SDK app is published (not in development mode)
- Ensure the meeting number and password are correct
