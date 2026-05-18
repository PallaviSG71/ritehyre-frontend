import { useEffect, useRef } from "react";

function TrackUserHistory({ type, id, pathname, event }) {
  const hasTracked = useRef(false);

  useEffect(() => {
    const token = localStorage.getItem("token");


    if (
      hasTracked.current ||
      !token ||
      token === "undefined" ||
      token === "null" ||
      !type ||
      !id ||
      !pathname ||
      !event
    ) {
      console.info("TrackUserHistory skipped: missing or invalid data");
      return;
    }

    hasTracked.current = true;

    const recordUserHistory = async () => {
      try {
        const response = await fetch(
          "https://127.0.0.1:8000/ritehyre/recorduserhistory/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Token ${token}`,
            },
            body: JSON.stringify({
              user_type: type,
              user_id: id,
              pathname,
              event,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          console.error("Failed to record user history:", data);
          return;
        }


        console.debug("User history recorded");
      } catch (error) {
        console.error("TrackUserHistory error:", error);
      }
    };

    recordUserHistory();
  }, [type, id, pathname, event]);

  return null;
}

export default TrackUserHistory;
