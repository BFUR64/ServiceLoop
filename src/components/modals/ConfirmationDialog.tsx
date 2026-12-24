import { Platform } from "react-native";
import { Button, Dialog, Portal, Text, useTheme } from "react-native-paper";

interface ConfirmationDialogProps {
  title: string;
  message: string;
  visible: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
  confirmLabel?: string;
  destructive?: boolean;
}

export default function ConfirmationDialog({
  title,
  message,
  visible,
  onConfirm,
  onDismiss,
  confirmLabel = "Confirm",
}: ConfirmationDialogProps) {
  const isWeb = Platform.OS === "web";

  const theme = useTheme();

  return (
    <Portal>
      <Dialog
        style={[
          isWeb && {
            alignSelf: "center",
            width: "100%",
            maxWidth: 700,
          },
        ]}
        visible={visible}
        onDismiss={onDismiss}
      >
        <Dialog.Title>{title}</Dialog.Title>

        <Dialog.Content>
          <Text>{message}</Text>
        </Dialog.Content>

        <Dialog.Actions>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button textColor={theme.colors.error} onPress={onConfirm}>
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
