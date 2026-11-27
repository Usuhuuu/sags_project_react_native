import {
  Return_Type,
  OrderScreenSeparator,
  OrderDataTypes,
} from "@/types/book_type";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  View,
  FlatList,
  Text,
  Dimensions,
  Image,
  TouchableOpacity,
} from "react-native";
import { OrderItem } from "@/components/book/order_inside_list";
import { BookingSkeleton } from "@/components/book/skeleton/book_skeleton";
import { useFocusEffect } from "expo-router";
import { useTheme } from "@/context/theme_context";
import * as SecureStorage from "expo-secure-store";
import OwnActivaterIndicator from "@/components/ui/loader_indicator";

export type Booking_Time_Validation_payload = {
  time_slots: string;
  date: Date;
  token: string;
  sport_hall_id: string;
  expireAt: string | Date;
  createdAt: string | Date;
  type: "sport" | "esport";
  startTime?: Date | string;
  timePackage?: number;
};
interface Order_Separator_props {
  data: OrderDataTypes;
  screen_type: OrderScreenSeparator;
  loadMore: () => void;
  loading: boolean;
}

const getUniqueListWithSessions = async (
  orderList: Return_Type[],
  loadValidSessions: () => Promise<string[]>,
): Promise<Return_Type[]> => {
  if (!orderList || orderList.length === 0) return [];
  let updatedList = [...orderList];
  try {
    const validSessions = await loadValidSessions();
    validSessions.forEach((session) => {
      try {
        const decoded = atob(session);
        const parsed = JSON.parse(decoded) as Booking_Time_Validation_payload;
        updatedList = updatedList.map((hall) => {
          let parsed_start_time = "",
            parsed_end_time = "";
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (parsed.type === "esport" && parsed.startTime !== undefined) {
            [parsed_start_time] = new Date(parsed.startTime)
              .toLocaleTimeString("en-US", {
                timeZone: tz,
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
              })
              .split(" - ");
            [parsed_end_time] = new Date(
              new Date(parsed.startTime).getTime() +
                (parsed.timePackage ?? 0) * 60000,
            )
              .toLocaleTimeString("en-US", {
                timeZone: tz,
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
              })
              .split(" - ");
          } else if (parsed.type === "sport") {
            [parsed_start_time, parsed_end_time] = parsed.time_slots.split("~");
          }
          console.log("endTime work needed");

          const sameSportHall =
            hall.zaal_ID.toString() === parsed.sport_hall_id.toString();
          const sameDay =
            new Date(hall.day).getTime() === new Date(parsed.date).getTime();

          const sameTimeSlots =
            parsed.type === "esport"
              ? true
              : hall.blocks.some(
                  (block) =>
                    new Date(block.start_time).getTime() ===
                      new Date(parsed_start_time).getTime() &&
                    new Date(block.end_time).getTime() ===
                      new Date(parsed_end_time).getTime(),
                );

          if (sameSportHall && sameDay && sameTimeSlots) {
            return {
              ...hall,
              session_obj: {
                time_slots: parsed.time_slots,
                date: parsed.date,
                token: parsed.token,
                sport_hall_id: parsed.sport_hall_id,
                expireAt: parsed.expireAt,
                createdAt: parsed.createdAt,
                type: parsed.type,
              },
            };
          }
          return hall;
        });
      } catch (err) {
        console.log("Error on validation session", err);
      }
    });
  } catch (err) {
    console.warn("Failed to parse paymentSession:", err);
  }

  const seen = new Set<string>();
  const filtered = updatedList.filter((hall) => {
    if (seen.has(hall._id)) return false;
    seen.add(hall._id);
    return true;
  });
  // Sort by day
  return filtered.sort((a, b) => {
    const aHasSession = Boolean(a.session_obj);
    const bHasSession = Boolean(b.session_obj);
    if (aHasSession !== bHasSession) {
      return aHasSession ? -1 : 1;
    }

    const dayA = new Date(Array.isArray(a.day) ? a.day[0] : a.day).getTime();
    const dayB = new Date(Array.isArray(b.day) ? b.day[0] : b.day).getTime();
    return dayA - dayB;
  });
};

const Order_Separator = ({
  data,
  screen_type,
  loadMore,
  loading,
}: Order_Separator_props) => {
  const { colors: Colors, theme } = useTheme();
  const [uniqueList, setUniqueList] = useState<Return_Type[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const sessionCacheRef = useRef<{
    tokens: string[];
    lastIndex: number | null;
  }>({
    tokens: [],
    lastIndex: null,
  });
  const { height } = Dimensions.get("screen");
  const { height: windowHeight } = Dimensions.get("window");
  const loadValidSessions = useCallback(async (): Promise<string[]> => {
    try {
      const indexStr = await SecureStorage.getItemAsync("paymentSessionIndex");

      const index = indexStr ? parseInt(indexStr, 10) : 0;

      if (
        sessionCacheRef.current.lastIndex === index &&
        sessionCacheRef.current.tokens.length
      ) {
        return sessionCacheRef.current.tokens;
      }

      const now = Date.now();
      const valid: string[] = [];

      for (let i = 1; i <= index; i++) {
        const dataStr = await SecureStorage.getItemAsync(`paymentSession_${i}`);

        if (!dataStr) continue;

        const { token, expireAt } = JSON.parse(dataStr);

        if (expireAt > now) {
          valid.push(token);
        } else {
          await SecureStorage.deleteItemAsync(`paymentSession_${i}`);
        }
      }

      sessionCacheRef.current = {
        tokens: valid,
        lastIndex: index,
      };

      return valid;
    } catch (err) {
      console.warn("session load failed", err);
      return [];
    }
  }, []);

  const orderList: Return_Type[] = useMemo(() => {
    if (screen_type === OrderScreenSeparator.TODAY_UPCOMING) {
      return data?.today_upcoming ?? [];
    } else if (screen_type === OrderScreenSeparator.HISTORY) {
      return data?.history ?? [];
    }
    return [];
  }, [data, screen_type]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const load = async () => {
        if (!isActive) return;
        setListLoading(true);
        if (!orderList || orderList.length === 0) {
          setUniqueList([]);
          setListLoading(false);
          return;
        }
        try {
          const list = await getUniqueListWithSessions(
            orderList,
            loadValidSessions,
          );
          if (isActive) setUniqueList(list);
        } catch (err) {
          console.log(err);
          if (isActive) setUniqueList([]);
        } finally {
          if (isActive) setListLoading(false);
        }
      };
      load();
      return () => {
        isActive = false;
      };
    }, [orderList, loadValidSessions]),
  );
  const { width } = Dimensions.get("window");

  const renderItem = useCallback(
    ({ item }: { item: Return_Type }) =>
      loading ? (
        <View
          style={{
            backgroundColor: Colors.containerColor,
            shadowColor: Colors.shadowColor,
            shadowOffset: { width: 1, height: 1 },
            shadowOpacity: 0.2,
            shadowRadius: 6,
            elevation: 4,
            borderRadius: 10,
            marginVertical: 10,
          }}
        >
          <BookingSkeleton width={width} theme={theme} />
        </View>
      ) : (
        <OrderItem item={item} />
      ),
    [loading, Colors, width, theme],
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.backgroundColor }}>
      <FlatList<Return_Type>
        data={uniqueList}
        keyExtractor={(item, index) => `${item._id}-${index}`}
        onEndReached={loadMore}
        onEndReachedThreshold={0.1}
        initialNumToRender={5}
        windowSize={5}
        removeClippedSubviews
        style={{ flex: 1, backgroundColor: Colors.backgroundColor }}
        renderItem={renderItem}
        ListEmptyComponent={
          listLoading ? (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                height: windowHeight - 250,
                backgroundColor: Colors.backgroundColor,
              }}
            >
              <OwnActivaterIndicator color={Colors.backgroundColor} />
            </View>
          ) : (
            <View
              style={{
                height: height - 300,
                backgroundColor: Colors.containerColor,
                shadowColor: Colors.shadowColor,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 4,
                borderRadius: 12,
                margin: 20,
                justifyContent: "space-evenly",
                flexDirection: "column",
              }}
            >
              <View style={{ alignItems: "center", paddingVertical: 30 }}>
                <Image
                  source={
                    screen_type === OrderScreenSeparator.TODAY_UPCOMING
                      ? require("@/assets/images/court_image.png")
                      : require("@/assets/images/booking_image.png")
                  }
                  style={{
                    width: 180,
                    height: 180,
                    backgroundColor: Colors.containerColor,
                  }}
                  tintColor={Colors.themeColorTextPure}
                />
              </View>
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Text
                  style={{
                    fontSize: 25,
                    fontWeight: 600,
                    color: Colors.themeColorTextPure,
                  }}
                >
                  {screen_type === OrderScreenSeparator.TODAY_UPCOMING
                    ? "No Bookings Yet"
                    : "History is Clear"}
                </Text>
                <Text
                  style={{
                    width: "70%",
                    fontSize: 16,
                    color: Colors.darkGrey,
                    lineHeight: 22,
                  }}
                  numberOfLines={3}
                >
                  {screen_type === OrderScreenSeparator.TODAY_UPCOMING
                    ? "Your next game is waiting! Tap below to explore sports halls and book your session."
                    : "This area will store all your completed hall reservations—from last week's soccer match to last year's practice session!"}
                </Text>
              </View>
              <View style={{ alignItems: "center", gap: 10 }}>
                <TouchableOpacity
                  style={{
                    padding: 20,
                    width: "80%",
                    alignItems: "center",
                    backgroundColor: Colors.primary,
                    borderRadius: 10,
                  }}
                  onPress={() => {
                    //router.push("/(tabs)/");
                    console.log("send to booking");
                  }}
                >
                  <Text style={{ color: Colors.white, fontSize: 20 }}>
                    {screen_type === OrderScreenSeparator.TODAY_UPCOMING
                      ? "Find a Sport Hall"
                      : "Book a Hall now"}
                  </Text>
                </TouchableOpacity>
                {screen_type === OrderScreenSeparator.TODAY_UPCOMING && (
                  <Text style={{ color: Colors.darkGrey }}>
                    View Past Bookings in History
                  </Text>
                )}
              </View>
            </View>
          )
        }
        ListFooterComponent={
          listLoading ? (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                height: windowHeight - 250,
                backgroundColor: Colors.backgroundColor,
              }}
            >
              <OwnActivaterIndicator color={Colors.backgroundColor} />
            </View>
          ) : (
            <View style={{ justifyContent: "center", alignItems: "center" }}>
              <Text style={{ color: Colors.littleDarkGrey }}>
                No more booking data
              </Text>
            </View>
          )
        }
      />
    </View>
  );
};

export default Order_Separator;
