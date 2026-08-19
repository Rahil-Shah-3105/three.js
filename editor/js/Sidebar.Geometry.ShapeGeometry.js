import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UIInteger, UIButton } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;

	// curveSegments

	const curveSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveSegmentsRow → ${curveSegmentsRow}`);
	const curveSegments = new UIInteger( parameters.curveSegments || 12 ).onChange( changeShape ).setRange( 1, Infinity );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveSegments → ${curveSegments}`);

	curveSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/shape_geometry/curveSegments' ) ).setClass( 'Label' ) );
	curveSegmentsRow.add( curveSegments );

	container.add( curveSegmentsRow );

	// to extrude
	const button = new UIButton( strings.getKey( 'sidebar/geometry/shape_geometry/extrude' ) ).onClick( toExtrude ).setClass( 'Label' ).setMarginLeft( '120px' );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): button → ${button}`);
	container.add( button );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		curveSegments.setValue( parameters.curveSegments );

	logger.debug('<<< Exiting refreshUI()');
	}

	signals.geometryChanged.add( function ( mesh ) {
	logger.debug(`>>> Entering add(mesh=${mesh})`);

		if ( mesh === object ) {

			refreshUI();

		}

	} );

	//

	function changeShape() {
	logger.debug('>>> Entering changeShape()');

		editor.execute( new SetGeometryCommand( editor, object, new THREE.ShapeGeometry(
			parameters.shapes,
			curveSegments.getValue()
		) ) );

	logger.debug('<<< Exiting changeShape()');
	}

	function toExtrude() {
	logger.debug('>>> Entering toExtrude()');

		editor.execute( new SetGeometryCommand( editor, object, new THREE.ExtrudeGeometry(
			parameters.shapes, {
				curveSegments: curveSegments.getValue()
			}
		) ) );

	logger.debug('<<< Exiting toExtrude()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
