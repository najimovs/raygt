const POINT = 0
const LINE = 1
const POLYGON = 2

function fromGeoJSONGeometry( geoJSONGeometry ) {

	switch ( geoJSONGeometry.type ) {

	case "Point":

		return fromGeoJSONPoint( geoJSONGeometry )

	case "MultiPoint":

		return fromGeoJSONMultiPoint( geoJSONGeometry )

	case "LineString":

		return fromGeoJSONLineString( geoJSONGeometry )

	case "MultiLineString":

		return fromGeoJSONMultiLineString( geoJSONGeometry )

	case "Polygon":

		return fromGeoJSONPolygon( geoJSONGeometry )

	case "MultiPolygon":

		return fromGeoJSONMultiPolygon( geoJSONGeometry )
	}
}

function fromGeoJSONPoint( geoJSONGeometry ) {

	const coordinates = geoJSONGeometry.coordinates
	const stride = coordinates.length

	return [
		POINT,
		stride,
		1,
		1,
		0, 1,
		0, 1,
		...coordinates,
	]
}

function fromGeoJSONMultiPoint( geoJSONGeometry ) {

	const coordinates = geoJSONGeometry.coordinates
	const stride = coordinates[ 0 ].length
	const partCount = coordinates.length
	const ringCount = partCount
	const partRingStart = []
	const ringCoordStart = []
	const flatCoords = []

	for ( let i = 0; i <= partCount; i++ ) {

		partRingStart.push( i )
	}

	for ( let i = 0; i <= ringCount; i++ ) {

		ringCoordStart.push( i )
	}

	for ( let i = 0; i < partCount; i++ ) {

		const point = coordinates[ i ]

		for ( let j = 0; j < stride; j++ ) {

			flatCoords.push( point[ j ] )
		}
	}

	return [
		POINT,
		stride,
		partCount,
		ringCount,
		...partRingStart,
		...ringCoordStart,
		...flatCoords,
	]
}

function fromGeoJSONLineString( geoJSONGeometry ) {

	const coordinates = geoJSONGeometry.coordinates
	const stride = coordinates[ 0 ].length
	const partCount = 1
	const ringCount = 1
	const coordCount = coordinates.length
	const partRingStart = [ 0, 1 ]
	const ringCoordStart = [ 0, coordCount ]
	const flatCoords = []

	for ( let i = 0; i < coordCount; i++ ) {

		const vertex = coordinates[ i ]

		for ( let j = 0; j < stride; j++ ) {

			flatCoords.push( vertex[ j ] )
		}
	}

	return [
		LINE,
		stride,
		partCount,
		ringCount,
		...partRingStart,
		...ringCoordStart,
		...flatCoords,
	]
}

function fromGeoJSONMultiLineString( geoJSONGeometry ) {

	const lines = geoJSONGeometry.coordinates
	const stride = lines[ 0 ][ 0 ].length
	const partCount = lines.length
	const ringCount = partCount
	const partRingStart = []
	const ringCoordStart = []
	const flatCoords = []

	let coordOffset = 0

	for ( let i = 0; i <= partCount; i++ ) {

		partRingStart.push( i )
	}

	for ( let i = 0; i < ringCount; i++ ) {

		ringCoordStart.push( coordOffset )

		const line = lines[ i ]
		const coordCount = line.length

		for ( let j = 0; j < coordCount; j++ ) {

			const vertex = line[ j ]

			for ( let k = 0; k < stride; k++ ) {

				flatCoords.push( vertex[ k ] )
			}
		}

		coordOffset += coordCount
	}

	ringCoordStart.push( coordOffset )

	return [
		LINE,
		stride,
		partCount,
		ringCount,
		...partRingStart,
		...ringCoordStart,
		...flatCoords,
	]
}

function fromGeoJSONPolygon( geoJSONGeometry ) {

	const rings = geoJSONGeometry.coordinates
	const stride = rings[ 0 ][ 0 ].length
	const partCount = 1
	const ringCount = rings.length
	const partRingStart = [ 0, ringCount ]
	const ringCoordStart = []
	const flatCoords = []
	let coordOffset = 0

	for ( let i = 0; i < ringCount; i++ ) {

		ringCoordStart.push( coordOffset )

		const ring = rings[ i ]
		const coordCount = ring.length

		for ( let j = 0; j < coordCount; j++ ) {

			const vertex = ring[ j ]

			for ( let k = 0; k < stride; k++ ) {

				flatCoords.push( vertex[ k ] )
			}
		}

		coordOffset += coordCount
	}

	ringCoordStart.push( coordOffset )

	return [
		POLYGON,
		stride,
		partCount,
		ringCount,
		...partRingStart,
		...ringCoordStart,
		...flatCoords,
	]
}

function fromGeoJSONMultiPolygon( geoJSONGeometry ) {

	const polygons = geoJSONGeometry.coordinates
	const stride = polygons[ 0 ][ 0 ][ 0 ].length
	const partCount = polygons.length
	const partRingStart = []
	const ringCoordStart = []
	const flatCoords = []
	let ringOffset = 0
	let coordOffset = 0

	partRingStart.push( 0 )

	for ( let i = 0; i < partCount; i++ ) {

		const rings = polygons[ i ]
		ringOffset += rings.length
		partRingStart.push( ringOffset )

		for ( let j = 0; j < rings.length; j++ ) {

			ringCoordStart.push( coordOffset )

			const ring = rings[ j ]
			const coordCount = ring.length

			for ( let k = 0; k < coordCount; k++ ) {

				const vertex = ring[ k ]

				for ( let d = 0; d < stride; d++ ) {

					flatCoords.push( vertex[ d ] )
				}
			}

			coordOffset += coordCount
		}
	}

	ringCoordStart.push( coordOffset )

	return [
		POLYGON,
		stride,
		partCount,
		ringOffset,
		...partRingStart,
		...ringCoordStart,
		...flatCoords,
	]
}

function toGeoJSONGeometry( rayGT ) {

	const type = rayGT[ 0 ]
	const partCount = rayGT[ 2 ]

	switch ( true ) {

	case type === POINT && partCount === 1:

		return toGeoJSONPoint( rayGT )

	case type === POINT && partCount > 1:

		return toGeoJSONMultiPoint( rayGT )

	case type === LINE && partCount === 1:

		return toGeoJSONLineString( rayGT )

	case type === LINE && partCount > 1:

		return toGeoJSONMultiLineString( rayGT )

	case type === POLYGON && partCount === 1:

		return toGeoJSONPolygon( rayGT )

	case type === POLYGON && partCount > 1:

		return toGeoJSONMultiPolygon( rayGT )
	}
}

function toGeoJSONPoint( rayGT ) {

	const stride = rayGT[ 1 ]
	const partCount = rayGT[ 2 ]
	const ringCount = rayGT[ 3 ]
	const coordsStart = 4 + ( partCount + 1 ) + ( ringCount + 1 )
	const coordinates = rayGT.slice( coordsStart, coordsStart + stride )

	return {
		type: "Point",
		coordinates,
	}
}

function toGeoJSONMultiPoint( rayGT ) {

	const stride = rayGT[ 1 ]
	const partCount = rayGT[ 2 ]
	const ringCount = rayGT[ 3 ]
	const coordsStart = 4 + ( partCount + 1 ) + ( ringCount + 1 )
	const coordinates = []

	for ( let i = 0; i < partCount; i++ ) {

		const offset = coordsStart + i * stride
		const point = rayGT.slice( offset, offset + stride )

		coordinates.push( point )
	}

	return {
		type: "MultiPoint",
		coordinates,
	}
}

function toGeoJSONLineString( rayGT ) {

	const stride = rayGT[ 1 ]
	const partCount = rayGT[ 2 ]
	const ringCount = rayGT[ 3 ]
	const coordsStart = 4 + ( partCount + 1 ) + ( ringCount + 1 )
	const coordCount = rayGT[ 4 + ( partCount + 1 ) + ringCount ]
	const coordinates = []

	for ( let i = 0; i < coordCount; i++ ) {

		const offset = coordsStart + i * stride
		const vertex = rayGT.slice( offset, offset + stride )

		coordinates.push( vertex )
	}

	return {
		type: "LineString",
		coordinates,
	}
}

function toGeoJSONMultiLineString( rayGT ) {

	const stride = rayGT[ 1 ]
	const partCount = rayGT[ 2 ]
	const ringCount = rayGT[ 3 ]
	const partPrefixLength = partCount + 1
	const ringPrefixLength = ringCount + 1
	const partStartIndex = 4
	const ringStartIndex = partStartIndex + partPrefixLength
	const coordsStart = ringStartIndex + ringPrefixLength
	const ringCoordStart = rayGT.slice( ringStartIndex, ringStartIndex + ringPrefixLength )
	const coordinates = []

	for ( let i = 0; i < partCount; i++ ) {

		const start = ringCoordStart[ i ]
		const end = ringCoordStart[ i + 1 ]

		const line = []

		for ( let j = start; j < end; j++ ) {

			const offset = coordsStart + j * stride

			line.push( rayGT.slice( offset, offset + stride ) )
		}

		coordinates.push( line )
	}

	return {
		type: "MultiLineString",
		coordinates,
	}
}

function toGeoJSONPolygon( rayGT ) {

	const stride = rayGT[ 1 ]
	const partCount = rayGT[ 2 ]
	const ringCount = rayGT[ 3 ]
	const partPrefixLength = partCount + 1
	const ringPrefixLength = ringCount + 1
	const partStartIndex = 4
	const ringStartIndex = partStartIndex + partPrefixLength
	const coordsStart = ringStartIndex + ringPrefixLength
	const ringCoordStart = rayGT.slice( ringStartIndex, ringStartIndex + ringPrefixLength )
	const coordinates = []

	for ( let i = 0; i < ringCount; i++ ) {

		const start = ringCoordStart[ i ]
		const end = ringCoordStart[ i + 1 ]
		const ring = []

		for ( let j = start; j < end; j++ ) {

			const offset = coordsStart + j * stride
			ring.push( rayGT.slice( offset, offset + stride ) )
		}

		coordinates.push( ring )
	}

	return {
		type: "Polygon",
		coordinates,
	}
}

function toGeoJSONMultiPolygon( rayGT ) {

	const stride = rayGT[ 1 ]
	const partCount = rayGT[ 2 ]
	const ringCount = rayGT[ 3 ]
	const partPrefixLength = partCount + 1
	const ringPrefixLength = ringCount + 1
	const partStartIndex = 4
	const ringStartIndex = partStartIndex + partPrefixLength
	const coordsStart = ringStartIndex + ringPrefixLength
	const partRingStart = rayGT.slice( partStartIndex, partStartIndex + partPrefixLength )
	const ringCoordStart = rayGT.slice( ringStartIndex, ringStartIndex + ringPrefixLength )
	const coordinates = []

	for ( let p = 0; p < partCount; p++ ) {

		const ringStart = partRingStart[ p ]
		const ringEnd = partRingStart[ p + 1 ]
		const polygon = []

		for ( let r = ringStart; r < ringEnd; r++ ) {

			const coordStart = ringCoordStart[ r ]
			const coordEnd = ringCoordStart[ r + 1 ]
			const ring = []

			for ( let i = coordStart; i < coordEnd; i++ ) {

				const offset = coordsStart + i * stride

				ring.push( rayGT.slice( offset, offset + stride ) )
			}

			polygon.push( ring )
		}

		coordinates.push( polygon )
	}

	return {
		type: "MultiPolygon",
		coordinates,
	}
}

module.exports = {
	POINT,
	LINE,
	POLYGON,

	fromGeoJSONGeometry,
	fromGeoJSONPoint,
	fromGeoJSONMultiPoint,
	fromGeoJSONLineString,
	fromGeoJSONMultiLineString,
	fromGeoJSONPolygon,
	fromGeoJSONMultiPolygon,

	toGeoJSONGeometry,
	toGeoJSONPoint,
	toGeoJSONMultiPoint,
	toGeoJSONLineString,
	toGeoJSONMultiLineString,
	toGeoJSONPolygon,
	toGeoJSONMultiPolygon
}
