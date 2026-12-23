import { createContext, useContext, useState } from "react";
import { Platform } from "react-native";
import { Portal, Snackbar } from "react-native-paper";

type WarningSnackContextType = {
  showWarningSnack: (message: string, duration?: number) => void;
};

const WarningSnackContext = createContext<WarningSnackContextType | null>(null);

export function WarningSnackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const [duration, setDuration] = useState(3000);

  function showWarningSnack(message: string, duration = 3000) {
    setMessage(message);
    setDuration(duration);
    setVisible(true);
  }

  function dismissWarningSnack() {
    setVisible(false);
  }

  const isWeb = Platform.OS === "web";

  return (
    <WarningSnackContext.Provider value={{ showWarningSnack }}>
      {children}

      <Portal>
        <Snackbar
          visible={visible}
          onDismiss={dismissWarningSnack}
          duration={duration}
          action={{
            label: "Hide",
            onPress: dismissWarningSnack,
          }}
          style={[
            isWeb && {
              width: "100%",
              maxWidth: 748,
              alignSelf: "center",
            },
          ]}
        >
          {message}
        </Snackbar>
      </Portal>
    </WarningSnackContext.Provider>
  );
}

export function useWarningSnack() {
  const context = useContext(WarningSnackContext);

  if (context === null) {
    throw new Error("useWarningSnack must be used within WarningSnackProvider");
  }

  return context;
}
