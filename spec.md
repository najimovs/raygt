# Ray Geometry Topology (RayGT)

## Specification v1.0.0

**Status:** Stable

------------------------------------------------------------------------

## 1. Overview

RayGT (Ray Geometry Topology) is a flat numeric topology format for
geometry storage.

It is designed for:

-   Efficient geometry processing
-   Binary-friendly layout
-   Prefix-sum indexing
-   Multi-geometry normalization

GeometryCollection is **NOT supported** in version 1.0.0.

All geometries are represented as a single flat numeric array (`number[]`).

------------------------------------------------------------------------

## 2. Core Principles

1.  Flat array only (`number[]`)
2.  No nested arrays
3.  No objects
4.  Prefix-sum indexing
5.  Multi-normalized representation
6.  Dimension (stride) is runtime-defined

------------------------------------------------------------------------

## 3. Geometry Types

| Constant | Value | Meaning |
|----------|-------|---------|
| POINT    | 0     | Point / MultiPoint |
| LINE     | 1     | LineString / MultiLineString |
| POLYGON  | 2     | Polygon / MultiPolygon |

Single vs Multi is determined by:

    partCount === 1 → single  
    partCount > 1 → multi

------------------------------------------------------------------------

## 4. RayGT Array Layout

Every RayGT geometry follows this structure:

    [
        type,
        stride,
        partCount,
        ringCount,
        ...partRingStart,
        ...ringCoordStart,
        ...flatCoords
    ]

### Coordinate Data Start Offset

The index where coordinate data begins is defined as:

    coordsStart =
        4 +
        (partCount + 1) +
        (ringCount + 1)

------------------------------------------------------------------------

## 5. Header Definition

### 5.1 type

-   Integer (0 \| 1 \| 2)
-   Determines topology semantics

### 5.2 stride

-   Integer ≥ 2
-   Number of numeric components per coordinate

Examples:

-   2 → \[x, y\]
-   3 → \[x, y, z\]
-   N → arbitrary dimension

### 5.3 partCount

-   Integer ≥ 1
-   Number of logical parts

Examples:

-   MultiPolygon → number of polygons
-   MultiLineString → number of lines
-   Polygon → 1

### 5.4 ringCount

-   Integer ≥ 1
-   Total number of rings

For multi geometries:

    ringCount equals the total number of rings across all parts.

For Point / MultiPoint:

    ringCount = partCount

------------------------------------------------------------------------

## 6. Prefix Arrays

### 6.1 partRingStart

-   Length = partCount + 1
-   Prefix-sum array defining ring ranges per part

Example:

    partRingStart = [0, 2, 5]

Means:

-   Part 0 → rings 0..1
-   Part 1 → rings 2..4

### 6.2 ringCoordStart

-   Length = ringCount + 1
-   Prefix-sum array defining coordinate ranges per ring

Example:

    ringCoordStart = [0, 5, 9]

Means:

-   Ring 0 → coords 0..4
-   Ring 1 → coords 5..8

------------------------------------------------------------------------

## 7. Coordinate Storage

Coordinates are flattened sequentially:

    flatCoords = [
        x0, y0,
        x1, y1,
        x2, y2,
        ...
    ]

Offset calculation:

    vertexOffset = coordsStart + (vertexIndex * stride)

------------------------------------------------------------------------

## 8. Multi-Normalization Rule

All geometries are internally multi-normalized:

-   Point → 1 part, 1 ring
-   MultiPoint → N parts, N rings
-   LineString → 1 part, 1 ring
-   MultiLineString → N parts, N rings
-   Polygon → 1 part, N rings
-   MultiPolygon → N parts, accumulated rings

------------------------------------------------------------------------

## 9. Invariants

For valid RayGT geometry:

1.  partRingStart\[0\] == 0
2.  ringCoordStart\[0\] == 0
3.  partRingStart\[last\] == ringCount
4.  ringCoordStart\[last\] == totalCoordCount
5.  Prefix arrays are monotonically increasing
6.  flatCoords.length == totalCoordCount \* stride

------------------------------------------------------------------------

## 10. Non-Goals (v1.0.0)

RayGT v1.0.0 does NOT include:

-   GeometryCollection support
-   Ring orientation enforcement

These concerns belong to higher application layers.

------------------------------------------------------------------------

End of Specification.
