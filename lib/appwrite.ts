import * as Linking from "expo-linking";
import { openAuthSessionAsync } from "expo-web-browser";
import { Account, Avatars, Client, Databases, OAuthProvider } from "react-native-appwrite";

export const config = {
  platform: "com.codytin.restate",
  endpoint:
    process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1",
  projectId:
    process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID || "6487f3f4c1f5d3a0b2e3",
  databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID || "6487f4a5c1f5d3a0b2e4",
  agentsCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_AGENTS_COLLECTION_ID || "agents",
  galleriesCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_GALLERIES_COLLECTION_ID || "galleries",
  reviewCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_REVIEW_COLLECTION_ID || "review",
  propertiesCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_PROPERTIES_COLLECTION_ID || "properties",
};

export const client = new Client();
client
  .setEndpoint(config.endpoint)
  .setProject(config.projectId)
  .setPlatform(config.platform);

export const avatar = new Avatars(client);
export const account = new Account(client);
export const databases = new Databases(client);

export async function login() {
  try {
    const redirectUri = Linking.createURL("/");
    const response = await account.createOAuth2Token(
      OAuthProvider.Google,
      redirectUri
    );

    if (!response) {
      throw new Error("Failed to login with Google");
    }

    const browserResult = await openAuthSessionAsync(
      response.toString(),
      redirectUri
    );

    if (browserResult.type !== "success") {
      throw new Error("Authentication was not successful");
    }

    const url = new URL(browserResult.url);
    const secret = url.searchParams.get("secret")?.toString() || "";
    const userId = url.searchParams.get("userId")?.toString() || "";

    if (!secret || !userId) {
      throw new Error("Missing authentication parameters");
    }

    const session = await account.createSession(userId, secret);
    if (!session) {
      throw new Error("Failed to create session");
    }

    return true;
  } catch (error) {
    console.error("Login error:", error);
    return false;
  }
}

export async function logout() {
  try {
    await account.deleteSession("current");
    return true;
  } catch (error) {
    console.error("Logout error:", error);
    return false;
  }
}

export async function getUser() {
  try {
    const user = await account.get();

    if (user.$id) {
      const userAvatar = avatar.getInitials({ name: user.name || "User" });

      return { ...user, avatar: userAvatar.toString() };
    }

    return user;
  } catch (error) {
    console.error("Get current user error:", error);
    return null;
  }
}
