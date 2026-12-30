import ViewFsDialog from "@/components/modals/ViewFsDialog";
import { WarningSnackProvider } from "@/components/snackbars/SnackContext";
import { bootstrap } from "@/initialization/bootstrap";
import { Stack, usePathname, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, useColorScheme, View } from "react-native";
import {
  IconButton,
  MD3DarkTheme,
  MD3LightTheme,
  PaperProvider,
  Surface,
  Tooltip,
} from "react-native-paper";

export default function RootLayout() {
  const segments = useSegments();
  const pathname = usePathname();

  const isDashboard = segments[0] === "[vehicleId]" || pathname === "/";

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const isWeb = Platform.OS === "web";

  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    async function initialize() {
      await bootstrap();
      setBootstrapped(true);
      setMounted(true);
    }

    initialize();
  }, []);

  const theme = mounted && isDark ? MD3DarkTheme : MD3LightTheme;

  return (
    <PaperProvider theme={theme}>
      <WarningSnackProvider>
        <ViewFsDialog bootstrapped={bootstrapped} />

        <View
          style={[
            { flex: 1 },
            isWeb && { backgroundColor: theme.colors.background },
          ]}
        >
          <Surface
            style={[
              { flex: 1 },
              isWeb && { width: "100%", maxWidth: 768, alignSelf: "center" },
            ]}
          >
            <Stack
              screenOptions={{
                headerTintColor: theme.colors.onSurface,
                headerStyle: { backgroundColor: theme.colors.background },
                contentStyle: {
                  backgroundColor: isDark ? "#25232A" : "#F7F3F9",
                }, // Derived from `<Surface elevation={1} />`
                headerShadowVisible: !isWeb,
                headerRight: () =>
                  isDashboard &&
                  mounted && (
                    <Tooltip title="Go to settings">
                      <IconButton
                        icon="cog"
                        onPress={() => router.navigate("/settings")}
                      />
                    </Tooltip>
                  ),
              }}
            >
              <Stack.Screen name="index" options={{ title: "ServiceLoop" }} />

              <Stack.Screen
                name="[vehicleId]"
                options={{ title: "ServiceLoop" }}
              />

              <Stack.Screen
                name="vehicle-editor/index"
                options={{ title: "Add Vehicle" }}
              />

              <Stack.Screen
                name="vehicle-editor/[vehicleId]"
                options={{ title: "Vehicle Edit" }}
              />

              <Stack.Screen
                name="settings/index"
                options={{ title: "Settings" }}
              />

              <Stack.Screen
                name="item-editor/[vehicleId]/[itemId]"
                options={{ title: "Item Edit" }}
              />

              <Stack.Screen
                name="item-editor/[vehicleId]"
                options={{ title: "Add Item" }}
              />
            </Stack>
          </Surface>
        </View>
      </WarningSnackProvider>
    </PaperProvider>
  );
}
