import { useRef } from "react";
import { Animated, Pressable } from "react-native";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";

export function AnimatedTabButton(props: BottomTabBarButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 1.25,
      useNativeDriver: true,
      speed: 50,
      bounciness: 12,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 8,
    }).start();
  };

  return (
    <Pressable
      onPress={props.onPress}
      onLongPress={props.onLongPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[props.style, { alignItems: "center", justifyContent: "center" }]}
    >
      <Animated.View style={{ transform: [{ scale }], alignItems: "center" }}>
        {props.children}
      </Animated.View>
    </Pressable>
  );
}
