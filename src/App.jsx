import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import Portfolio from "./Portfolio";
import { demoProfile } from "./profileData";

export default function App() {
  const [profile, setProfile] = useState(demoProfile);

  useEffect(() => {
    if (!db) return;

    const unsubscribe = onSnapshot(
      doc(db, "publicProfiles", "james-francis-rodriguez"),

      (snapshot) => {
        if (snapshot.exists()) {
          setProfile({
            ...demoProfile,
            ...snapshot.data(),

            businessName: "James Francis Rodriguez",
            developerName: "James Francis Rodriguez",
          });
        }
      },

      (error) => {
        console.error("Error loading portfolio:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <Portfolio
      profile={profile}
      demo={true}
      loading={false}
      unavailable={false}
    />
  );
}