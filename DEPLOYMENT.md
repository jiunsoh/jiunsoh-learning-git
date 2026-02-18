# Deploying StockPilot to Firebase App Hosting

This guide will walk you through deploying your StockPilot application to the web using Firebase App Hosting. Once deployed, you'll have a public URL you can share with your staff.

The recommended way to deploy is by connecting your project to a GitHub repository, which enables automatic builds and deployments whenever you push changes.

## Step 1: Prepare Your Code on GitHub

1.  **Create a GitHub Repository:** If you haven't already, create a new repository on [GitHub](https://github.com/new). It can be public or private.
2.  **Push Your Code:** Follow the instructions on GitHub to upload your local project code to the new repository.

## Step 2: Create a Firebase Project

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Click **"Add project"** and follow the on-screen instructions to create a new Firebase project. If you have an existing project, you can use that one.

## Step 3: Set Up Firebase App Hosting

1.  In the Firebase Console, navigate to the **Build** section on the left-hand menu and click on **App Hosting**.
2.  Click **"Get started"**.
3.  You will be guided through creating a new "backend". Follow these steps:
    *   **Connect to GitHub:** Authorize Firebase to access your GitHub account and select the repository you created in Step 1.
    *   **Configure Backend Settings:**
        *   **Root Directory:** Leave this as the default (`/`).
        *   **Live Branch:** Select the main branch of your repository (e.g., `main` or `master`).
    *   Click **"Finish and deploy"**.

## Step 4: Access Your Deployed App

Firebase will now start the first deployment process. This may take a few minutes.

*   You can monitor the deployment status in the App Hosting dashboard.
*   Once completed, Firebase will provide you with a public URL (e.g., `https://your-app-name.web.app`).

That's it! Your StockPilot application is now live. You can share this URL with your staff.

### Future Deployments

From now on, every time you push a change to your main GitHub branch, Firebase App Hosting will automatically rebuild and deploy the latest version of your application.
