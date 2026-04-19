'use client';

import { useAuth } from '@clerk/nextjs';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useWaypointStore } from '@/store/waypoint.store';
import { useRouteStore } from '@/store/route.store';
import { useTripStore } from '@/store/trip.store';
import { computeRoute, createTrip, addWaypoint as addWaypointApi, clearWaypoints } from '@/lib/trips.api';
import { Spinner } from '@/components/ui/spinner';
import { RoutingMode } from '@moto/types';
import type { Waypoint } from '@moto/types';

function WaypointItem({
  waypoint,
  index,
  total,
  onRemove,
}: {
  waypoint: Waypoint;
  index: number;
  total: number;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: waypoint.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isStart = index === 0;
  const isEnd = index === total - 1 && total > 1;
  const label = isStart ? 'S' : isEnd ? 'E' : String(index + 1);
  const color = isStart
    ? 'bg-green-500'
    : isEnd
      ? 'bg-red-500'
      : 'bg-orange-500';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded px-3 py-2 hover:bg-slate-800/50"
    >
      <span
        {...attributes}
        {...listeners}
        className="cursor-grab select-none text-slate-600 hover:text-slate-400"
        aria-label="Drag to reorder"
      >
        &#x2807;&#x2807;
      </span>
      <span
        className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${color}`}
      >
        {label}
      </span>
      <span className="flex-1 truncate font-mono text-xs text-slate-300">
        {waypoint.label ??
          `${waypoint.location.coordinates[1].toFixed(4)}, ${waypoint.location.coordinates[0].toFixed(4)}`}
      </span>
      <button
        onClick={onRemove}
        className="text-xs text-slate-600 hover:text-red-400"
        title="Remove waypoint"
        aria-label={`Remove waypoint ${label}`}
      >
        &#x2715;
      </button>
    </div>
  );
}

export function WaypointList() {
  const { waypoints, removeWaypoint, reorderWaypoints, setWaypoints } = useWaypointStore();
  const { setRoute, setComputing, setError, isComputing, error } =
    useRouteStore();
  const { currentTrip, setCurrentTrip } = useTripStore();
  const { getToken } = useAuth();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = waypoints.findIndex((w) => w.id === active.id);
      const newIndex = waypoints.findIndex((w) => w.id === over.id);
      const reordered = arrayMove(waypoints, oldIndex, newIndex);
      reorderWaypoints(reordered.map((w) => w.id));
    }
  };

  const handleComputeRoute = async () => {
    const token = await getToken();
    if (!token) return;
    setComputing(true);
    setError(null);
    try {
      let trip = currentTrip;

      if (!trip) {
        trip = await createTrip(token, {
          title: 'New Trip',
          routingMode: RoutingMode.ON_ROAD,
        });
        setCurrentTrip(trip);
      } else {
        await clearWaypoints(token, trip.id);
      }

      // Persist all current local waypoints to the backend in order
      const persistedWaypoints: Waypoint[] = [];
      for (const wp of waypoints) {
        const saved = await addWaypointApi(token, trip.id, {
          longitude: wp.location.coordinates[0],
          latitude: wp.location.coordinates[1],
          label: wp.label,
        });
        persistedWaypoints.push(saved);
      }
      setWaypoints(persistedWaypoints);

      const route = await computeRoute(token, trip.id);
      setRoute(route);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Route computation failed',
      );
    } finally {
      setComputing(false);
    }
  };

  if (waypoints.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 p-6 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-lg">
          +
        </div>
        <p className="text-xs text-slate-500">
          Click on the map to add waypoints
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 p-2">
      <p className="px-1 text-xs font-medium uppercase tracking-wider text-slate-500">
        Waypoints
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={waypoints.map((w) => w.id)}
          strategy={verticalListSortingStrategy}
        >
          {waypoints.map((wp, i) => (
            <WaypointItem
              key={wp.id}
              waypoint={wp}
              index={i}
              total={waypoints.length}
              onRemove={() => removeWaypoint(wp.id)}
            />
          ))}
        </SortableContext>
      </DndContext>

      {error && (
        <div className="mt-1 rounded bg-red-900/30 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      {waypoints.length >= 2 && (
        <button
          onClick={handleComputeRoute}
          disabled={isComputing}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isComputing ? (
            <>
              <Spinner size="sm" />
              Computing...
            </>
          ) : (
            'Compute Route'
          )}
        </button>
      )}
    </div>
  );
}
