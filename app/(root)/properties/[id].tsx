import { useLocalSearchParams } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

const PropertyDetails = () => {
  const { id } = useLocalSearchParams();
  console.log(id);
  return (
    <View>
      <Text>Property Details for ID: {id}</Text>
    </View>
  );
};

export default PropertyDetails;
