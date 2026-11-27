import { useTheme } from "@/context/theme_context";
import React, { useEffect, useMemo } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

function createStyles(c: any, theme: "light" | "dark") {
  const isDark = theme === "dark";

  return StyleSheet.create({
    wrapper: {
      width: "100%",
      paddingVertical: 8,
      paddingHorizontal: 16,
    },

    cardShadow: {
      borderRadius: 16,
      backgroundColor: c.surface,

      shadowColor: c.accentPrimary,
      shadowOffset: {
        width: 0,
        height: isDark ? 6 : 10,
      },
      shadowOpacity: isDark ? 0.28 : 0.16,
      shadowRadius: isDark ? 22 : 20,

      elevation: 14,
    },

    card: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.border,
      overflow: "hidden",
      backgroundColor: c.surface,
    },

    accentBar: {
      height: 3,
      width: "100%",
    },

    inner: {
      padding: 16,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },

    statusPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 9999,
      borderWidth: 1,
    },

    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },

    statusLabel: {
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 0.9,
    },

    hallName: {
      color: c.accentPrimary,
      fontSize: 20,
      fontWeight: "700",
      letterSpacing: -0.4,
      marginBottom: 6,
    },

    dateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 14,
    },

    dateText: {
      color: c.outline,
      fontSize: 13,
    },

    divider: {
      height: 1,
      backgroundColor: c.borderSubtle,
      marginVertical: 12,
    },

    blocks: {
      gap: 12,
    },

    blockItem: {
      gap: 8,
    },

    blockRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    timeChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 6,
      backgroundColor: c.accentPrimaryGlow,
      borderWidth: 1,
      borderColor: c.accentPrimaryBorder,
    },

    timeText: {
      color: c.onSurfaceVariant,
      fontSize: 12,
      fontWeight: "500",
    },

    playerChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 6,
      backgroundColor: c.surfaceHigh,
      borderWidth: 1,
      borderColor: c.borderSubtle,
    },

    playerText: {
      fontSize: 12,
      fontWeight: "500",
    },

    confirmedOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "flex-end",
      padding: 16,
      zIndex: 10,
    },

    confirmedViewBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 13,
      borderRadius: 10,
      backgroundColor: c.accentPrimaryGlow,
      borderWidth: 1,
      borderColor: c.accentPrimaryBorder,
    },

    expandSection: {
      overflow: "hidden",
    },

    section: {
      marginBottom: 14,
    },

    sectionLabel: {
      color: c.outline,
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 1.4,
      textTransform: "uppercase",
      marginBottom: 8,
    },

    sectionBox: {
      backgroundColor: c.surfaceHigh,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.borderSubtle,
      overflow: "hidden",
    },

    fieldRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 14,
      paddingVertical: 12,
    },

    fieldRowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: c.borderSubtle,
    },

    fieldLabel: {
      color: c.outline,
      fontSize: 13,
    },

    fieldValue: {
      color: c.onSurfaceVariant,
      fontSize: 13,
      fontWeight: "500",
      textAlign: "right",
      flex: 1,
      marginLeft: 12,
    },

    actions: {
      gap: 8,
      marginTop: 4,
      marginBottom: 8,
    },

    cancelBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      padding: 13,
      borderRadius: 10,
      backgroundColor: c.errorGlow,
      borderWidth: 1,
      borderColor: c.errorBorder,
    },

    cancelBtnText: {
      color: c.errorColor,
      fontSize: 14,
      fontWeight: "600",
    },

    supportBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      padding: 13,
      borderRadius: 10,
      backgroundColor: c.surfaceHigh,
      borderWidth: 1,
      borderColor: c.borderSubtle,
    },

    supportBtnText: {
      color: c.outline,
      fontSize: 14,
      fontWeight: "500",
    },

    reviewBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      padding: 13,
      borderRadius: 10,
      backgroundColor: c.accentPrimary,
    },

    reviewBtnText: {
      color: c.white,
      fontSize: 14,
      fontWeight: "700",
    },

    payBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      padding: 13,
      borderRadius: 10,
      backgroundColor: "#007AFF",

      shadowColor: "#007AFF",
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.5,
      shadowRadius: 16,

      elevation: 10,
    },

    payBtnText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "700",
    },

    expandBtn: {
      marginTop: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 13,
      borderRadius: 10,
      backgroundColor: c.accentPrimaryGlow,
      borderWidth: 1,
      borderColor: c.accentPrimaryBorder,
    },

    expandBtnText: {
      color: c.accentPrimary,
      fontSize: 14,
      fontWeight: "600",
    },

    progressBar: {
      height: 4,
      borderRadius: 4,
      backgroundColor: c.borderSubtle,
    },
  });
}

const Shimmer = React.memo(
  ({
    width,
    height,
    radius = 6,
  }: {
    width: number;
    height: number;
    radius?: number;
  }) => {
    const shimmer = useSharedValue(0);

    useEffect(() => {
      shimmer.value = withRepeat(
        withTiming(1, {
          duration: 1000,
          easing: Easing.inOut(Easing.cubic),
        }),
        -1,
        true,
      );
    }, [shimmer]);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: interpolate(shimmer.value, [0, 1], [0.3, 0.7]),
    }));

    return (
      <Animated.View
        style={[
          {
            width,
            height,
            borderRadius: radius,
            backgroundColor: "#e0e0e0",
          },
          animatedStyle,
        ]}
      />
    );
  },
);

export function BookingSkeleton({
  width,
  theme,
}: {
  width: number;
  theme: "light" | "dark";
}) {
  const { colors: Colors } = useTheme();

  const S = useMemo(() => createStyles(Colors as any, theme), [Colors, theme]);

  const innerWidth = width - 64;

  return (
    <View
      style={{
        paddingVertical: 8,
        paddingHorizontal: 20,
      }}
    >
      <View style={S.cardShadow}>
        <View style={S.card}>
          <View
            style={[
              S.accentBar,
              {
                backgroundColor: Colors.surfaceHighest,
              },
            ]}
          />

          <View style={S.inner}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <Shimmer width={112} height={26} radius={13} />

              <Shimmer width={84} height={26} radius={13} />
            </View>

            <Shimmer width={innerWidth * 0.72} height={22} radius={6} />

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginTop: 8,
                marginBottom: 16,
              }}
            >
              <Shimmer width={12} height={12} radius={6} />

              <Shimmer width={innerWidth * 0.38} height={12} radius={4} />
            </View>

            <View
              style={{
                height: 1,
                backgroundColor: Colors.borderSubtle,
                marginBottom: 14,
              }}
            />

            {[0, 1].map((index) => (
              <View
                key={index}
                style={{
                  marginBottom: 14,
                  gap: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    gap: 8,
                  }}
                >
                  <Shimmer width={innerWidth * 0.46} height={28} radius={6} />

                  <Shimmer width={72} height={28} radius={6} />
                </View>

                <Shimmer width={innerWidth} height={4} radius={2} />
              </View>
            ))}

            <View
              style={{
                marginTop: 6,
              }}
            >
              <Shimmer width={innerWidth * 0.9} height={46} radius={10} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
