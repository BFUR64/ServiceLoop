import { createContext, useCallback, useState } from "react";
import { Platform } from "react-native";
import { Portal, Snackbar } from "react-native-paper";

export type WarningSnackAction = {
  label: string;
  onPress: () => void | Promise<void>;
};

export type WarningSnackContextType = {
  showWarningSnack: (
    message: string,
    duration?: number,
    action?: WarningSnackAction,
  ) => void;
};

export const WarningSnackContext =
  createContext<WarningSnackContextType | null>(null);

export function WarningSnackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const [duration, setDuration] = useState(3000);
  const [action, setAction] = useState<WarningSnackAction | undefined>();

  const showWarningSnack = useCallback(
    (message: string, duration = 3000, action?: WarningSnackAction) => {
      setMessage(message);
      setDuration(duration);
      setAction(action);
      setVisible(true);
    },
    [],
  );

  const dismissWarningSnack = useCallback(() => {
    setVisible(false);
  }, []);

  const isWeb = Platform.OS === "web";

  return (
    <WarningSnackContext.Provider value={{ showWarningSnack }}>
      {children}

      <Portal>
        <Snackbar
          visible={visible}
          onDismiss={dismissWarningSnack}
          duration={duration}
          {...(action && {
            action: {
              label: action.label,
              onPress: async () => {
                await action.onPress();
                dismissWarningSnack();
              },
            },
          })}
          style={[
            isWeb && {
              width: "90%",
              maxWidth: 700,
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
