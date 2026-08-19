import { UIDiv, UIButton, UIRow } from './libs/ui.js';

import { computeMikkTSpaceTangents } from 'three/addons/utils/BufferGeometryUtils.js';
import * as MikkTSpace from 'three/addons/libs/mikktspace.module.js';
const logger = console;

function SidebarGeometryModifiers( editor, object ) {
logger.debug(`>>> Entering SidebarGeometryModifiers(editor=${editor},object=${object})`);

	const strings = editor.strings;

	const signals = editor.signals;

	const container = new UIDiv().setMarginLeft( '120px' );
	logger.debug(`SidebarGeometryModifiers(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;

	// Compute Vertex Normals

	const computeVertexNormalsButton = new UIButton( strings.getKey( 'sidebar/geometry/compute_vertex_normals' ) );
	logger.debug(`SidebarGeometryModifiers(editor=${editor},object=${object}): computeVertexNormalsButton → ${computeVertexNormalsButton}`);
	computeVertexNormalsButton.onClick( function () {
	logger.debug('>>> Entering onClick()');

		geometry.computeVertexNormals();

		signals.geometryChanged.dispatch( object );

	} );

	const computeVertexNormalsRow = new UIRow();
	logger.debug(`SidebarGeometryModifiers(editor=${editor},object=${object}): computeVertexNormalsRow → ${computeVertexNormalsRow}`);
	computeVertexNormalsRow.add( computeVertexNormalsButton );
	container.add( computeVertexNormalsRow );

	// Compute Vertex Tangents

	if ( geometry.hasAttribute( 'position' ) && geometry.hasAttribute( 'normal' ) && geometry.hasAttribute( 'uv' ) ) {

		const computeVertexTangentsButton = new UIButton( strings.getKey( 'sidebar/geometry/compute_vertex_tangents' ) );
		logger.debug(`SidebarGeometryModifiers(editor=${editor},object=${object}): computeVertexTangentsButton → ${computeVertexTangentsButton}`);
		computeVertexTangentsButton.onClick( async function () {

			await MikkTSpace.ready;

			computeMikkTSpaceTangents( geometry, MikkTSpace );

			signals.geometryChanged.dispatch( object );

		} );

		const computeVertexTangentsRow = new UIRow();
		logger.debug(`SidebarGeometryModifiers(editor=${editor},object=${object}): computeVertexTangentsRow → ${computeVertexTangentsRow}`);
		computeVertexTangentsRow.add( computeVertexTangentsButton );
		container.add( computeVertexTangentsRow );

	}

	// Center Geometry

	const centerButton = new UIButton( strings.getKey( 'sidebar/geometry/center' ) );
	logger.debug(`SidebarGeometryModifiers(editor=${editor},object=${object}): centerButton → ${centerButton}`);
	centerButton.onClick( function () {

		geometry.center();

		signals.geometryChanged.dispatch( object );

	} );

	const centerRow = new UIRow();
	logger.debug(`SidebarGeometryModifiers(editor=${editor},object=${object}): centerRow → ${centerRow}`);
	centerRow.add( centerButton );
	container.add( centerRow );

	//

	logger.debug('<<< Exiting onClick()');
logger.debug(`<<< Exiting SidebarGeometryModifiers(editor=${editor},object=${object})`);
	return container;

}

export { SidebarGeometryModifiers };
