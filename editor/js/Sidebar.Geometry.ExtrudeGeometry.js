import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UIInteger, UICheckbox, UIButton, UINumber } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;
	const options = parameters.options;
	options.curveSegments = options.curveSegments != undefined ? options.curveSegments : 12;
	options.steps = options.steps != undefined ? options.steps : 1;
	options.depth = options.depth != undefined ? options.depth : 1;
	const bevelThickness = options.bevelThickness !== undefined ? options.bevelThickness : 0.2;
	options.bevelThickness = bevelThickness;
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): options.bevelThickness → ${options.bevelThickness}`);
	options.bevelSize = options.bevelSize !== undefined ? options.bevelSize : bevelThickness - 0.1;
	options.bevelOffset = options.bevelOffset !== undefined ? options.bevelOffset : 0;
	options.bevelSegments = options.bevelSegments !== undefined ? options.bevelSegments : 3;


	// curveSegments

	const curveSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveSegmentsRow → ${curveSegmentsRow}`);
	const curveSegments = new UIInteger( options.curveSegments ).onChange( update ).setRange( 1, Infinity );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveSegments → ${curveSegments}`);

	curveSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/curveSegments' ) ).setClass( 'Label' ) );
	curveSegmentsRow.add( curveSegments );

	container.add( curveSegmentsRow );

	// steps

	const stepsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): stepsRow → ${stepsRow}`);
	const steps = new UIInteger( options.steps ).onChange( update ).setRange( 1, Infinity );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): steps → ${steps}`);

	stepsRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/steps' ) ).setClass( 'Label' ) );
	stepsRow.add( steps );

	container.add( stepsRow );

	// depth

	const depthRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depthRow → ${depthRow}`);
	const depth = new UINumber( options.depth ).onChange( update ).setRange( 1, Infinity );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depth → ${depth}`);

	depthRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/depth' ) ).setClass( 'Label' ) );
	depthRow.add( depth );

	container.add( depthRow );

	// enabled

	const enabledRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): enabledRow → ${enabledRow}`);
	const enabled = new UICheckbox( options.bevelEnabled ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): enabled → ${enabled}`);

	enabledRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/bevelEnabled' ) ).setClass( 'Label' ) );
	enabledRow.add( enabled );

	container.add( enabledRow );

	// thickness

	const thicknessRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thicknessRow → ${thicknessRow}`);
	const thickness = new UINumber( options.bevelThickness ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thickness → ${thickness}`);

	thicknessRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/bevelThickness' ) ).setClass( 'Label' ) );
	thicknessRow.add( thickness );

	container.add( thicknessRow );

	// size

	const sizeRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): sizeRow → ${sizeRow}`);
	const size = new UINumber( options.bevelSize ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): size → ${size}`);

	sizeRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/bevelSize' ) ).setClass( 'Label' ) );
	sizeRow.add( size );

	container.add( sizeRow );

	// offset

	const offsetRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): offsetRow → ${offsetRow}`);
	const offset = new UINumber( options.bevelOffset ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): offset → ${offset}`);

	offsetRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/bevelOffset' ) ).setClass( 'Label' ) );
	offsetRow.add( offset );

	container.add( offsetRow );

	// segments

	const segmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): segmentsRow → ${segmentsRow}`);
	const segments = new UIInteger( options.bevelSegments ).onChange( update ).setRange( 0, Infinity );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): segments → ${segments}`);

	segmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/extrude_geometry/bevelSegments' ) ).setClass( 'Label' ) );
	segmentsRow.add( segments );

	container.add( segmentsRow );

	updateBevelRow( options.bevelEnabled );

	const button = new UIButton( strings.getKey( 'sidebar/geometry/extrude_geometry/shape' ) ).onClick( toShape ).setClass( 'Label' ).setMarginLeft( '120px' );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): button → ${button}`);
	container.add( button );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function updateBevelRow( enabled ) {
	logger.debug(`>>> Entering updateBevelRow(enabled=${enabled})`);

		if ( enabled === true ) {

			thicknessRow.setDisplay( '' );
			sizeRow.setDisplay( '' );
			offsetRow.setDisplay( '' );
			segmentsRow.setDisplay( '' );

		} else {

			thicknessRow.setDisplay( 'none' );
			sizeRow.setDisplay( 'none' );
			offsetRow.setDisplay( 'none' );
			segmentsRow.setDisplay( 'none' );

		}

	logger.debug(`<<< Exiting updateBevelRow(enabled=${enabled})`);
	}

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const options = object.geometry.parameters.options;

		curveSegments.setValue( options.curveSegments );
		steps.setValue( options.steps );
		depth.setValue( options.depth );
		enabled.setValue( options.bevelEnabled );
		thickness.setValue( options.bevelThickness );
		size.setValue( options.bevelSize );
		offset.setValue( options.bevelOffset );
		segments.setValue( options.bevelSegments );

		updateBevelRow( options.bevelEnabled );

	logger.debug('<<< Exiting refreshUI()');
	}

	signals.geometryChanged.add( function ( mesh ) {
	logger.debug(`>>> Entering add(mesh=${mesh})`);

		if ( mesh === object ) {

			refreshUI();

		}

	} );

	//

	function update() {
	logger.debug('>>> Entering update()');

		updateBevelRow( enabled.getValue() );

		editor.execute( new SetGeometryCommand( editor, object, new THREE.ExtrudeGeometry(
			parameters.shapes,
			{
				curveSegments: curveSegments.getValue(),
				steps: steps.getValue(),
				depth: depth.getValue(),
				bevelEnabled: enabled.getValue(),
				bevelThickness: thickness !== undefined ? thickness.getValue() : options.bevelThickness,
				bevelSize: size !== undefined ? size.getValue() : options.bevelSize,
				bevelOffset: offset !== undefined ? offset.getValue() : options.bevelOffset,
				bevelSegments: segments !== undefined ? segments.getValue() : options.bevelSegments
			}
		) ) );

	logger.debug('<<< Exiting update()');
	}

	function toShape() {
	logger.debug('>>> Entering toShape()');

		editor.execute( new SetGeometryCommand( editor, object, new THREE.ShapeGeometry(
			parameters.shapes,
			options.curveSegments
		) ) );

	logger.debug('<<< Exiting toShape()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
