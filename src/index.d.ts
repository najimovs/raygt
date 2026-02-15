/* -------------------------------------------------------------------------- */
/*                                BRANDING                                    */
/* -------------------------------------------------------------------------- */

declare const __rayGTBrand: unique symbol

/* -------------------------------------------------------------------------- */
/*                              TYPE CONSTANTS                                */
/* -------------------------------------------------------------------------- */

export declare const POINT: 0
export declare const LINE: 1
export declare const POLYGON: 2

export type RayGTType = typeof POINT | typeof LINE | typeof POLYGON

/* -------------------------------------------------------------------------- */
/*                             GENERIC RAYGT TYPE                             */
/* -------------------------------------------------------------------------- */

/**
 * Generic RayGT topology.
 *
 * T encodes geometry type at compile-time.
 */
export type RayGT<T extends RayGTType = RayGTType> =
	readonly number[] & {
		readonly 0: T
		readonly [ __rayGTBrand ]: true
	}

/* -------------------------------------------------------------------------- */
/*                           GEOJSON INPUT TYPES                              */
/* -------------------------------------------------------------------------- */

export type GeoJSONPoint = {
	type: "Point"
	coordinates: number[]
}

export type GeoJSONMultiPoint = {
	type: "MultiPoint"
	coordinates: number[][]
}

export type GeoJSONLineString = {
	type: "LineString"
	coordinates: number[][]
}

export type GeoJSONMultiLineString = {
	type: "MultiLineString"
	coordinates: number[][][]
}

export type GeoJSONPolygon = {
	type: "Polygon"
	coordinates: number[][][]
}

export type GeoJSONMultiPolygon = {
	type: "MultiPolygon"
	coordinates: number[][][][]
}

export type SupportedGeoJSONGeometry =
	| GeoJSONPoint
	| GeoJSONMultiPoint
	| GeoJSONLineString
	| GeoJSONMultiLineString
	| GeoJSONPolygon
	| GeoJSONMultiPolygon

/* -------------------------------------------------------------------------- */
/*                                   FROM                                     */
/* -------------------------------------------------------------------------- */

export declare function fromGeoJSONPoint(
	geoJSONGeometry: GeoJSONPoint
): RayGT<typeof POINT>

export declare function fromGeoJSONMultiPoint(
	geoJSONGeometry: GeoJSONMultiPoint
): RayGT<typeof POINT>

export declare function fromGeoJSONLineString(
	geoJSONGeometry: GeoJSONLineString
): RayGT<typeof LINE>

export declare function fromGeoJSONMultiLineString(
	geoJSONGeometry: GeoJSONMultiLineString
): RayGT<typeof LINE>

export declare function fromGeoJSONPolygon(
	geoJSONGeometry: GeoJSONPolygon
): RayGT<typeof POLYGON>

export declare function fromGeoJSONMultiPolygon(
	geoJSONGeometry: GeoJSONMultiPolygon
): RayGT<typeof POLYGON>

export declare function fromGeoJSONGeometry(
	geoJSONGeometry: SupportedGeoJSONGeometry
): RayGT

/* -------------------------------------------------------------------------- */
/*                                    TO                                      */
/* -------------------------------------------------------------------------- */

export declare function toGeoJSONPoint(
	rayGT: RayGT<typeof POINT>
): GeoJSONPoint

export declare function toGeoJSONMultiPoint(
	rayGT: RayGT<typeof POINT>
): GeoJSONMultiPoint

export declare function toGeoJSONLineString(
	rayGT: RayGT<typeof LINE>
): GeoJSONLineString

export declare function toGeoJSONMultiLineString(
	rayGT: RayGT<typeof LINE>
): GeoJSONMultiLineString

export declare function toGeoJSONPolygon(
	rayGT: RayGT<typeof POLYGON>
): GeoJSONPolygon

export declare function toGeoJSONMultiPolygon(
	rayGT: RayGT<typeof POLYGON>
): GeoJSONMultiPolygon

export declare function toGeoJSONGeometry(
	rayGT: RayGT
): SupportedGeoJSONGeometry

/* -------------------------------------------------------------------------- */
/*                               TYPE GUARDS                                  */
/* -------------------------------------------------------------------------- */

export declare function isRayGT( value: unknown ): value is RayGT
