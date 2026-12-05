import Destination from "@/models/Destination";
import RoutingRule from "@/models/RoutingRule";
import Source from "@/models/Source";
import TrackingPlan from "@/models/TrackingPlan";
import { usageByDay } from "@/lib/fixtures";

export async function getOverview() {
  const [sources, destinations, plans, rules] = await Promise.all([
    Source.find().lean(),
    Destination.find().lean(),
    TrackingPlan.countDocuments(),
    RoutingRule.find().lean(),
  ]);
  const activeSourceCount = sources.filter((source) => source.status === "active").length;
  const activeDestinationCount = destinations.filter((destination) => destination.status === "active").length;
  const routedEvents = rules.reduce((sum, rule) => sum + rule.eventsRouted, 0);
  return {
    eventsToday: 38_240,
    eventsTodayChange: 12.8,
    activeSources: activeSourceCount,
    totalSources: sources.length,
    activeDestinations: activeDestinationCount,
    totalDestinations: destinations.length,
    trackingPlans: plans,
    activeRules: rules.filter((rule) => rule.enabled).length,
    routedEvents: routedEvents || 36_840,
    deliveryRate: 99.94,
    usageByDay,
    connections: destinations.map((destination) => ({
      id: destination._id,
      name: destination.name,
      status: destination.status,
      deliveryRate: destination.deliveryRate,
      eventsToday: destination.eventsToday,
    })),
  };
}
