import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UIInteger, UINumber } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;

	// radius

	const radiusRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radiusRow → ${radiusRow}`);
	const radius = new UINumber( parameters.radius ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radius → ${radius}`);

	radiusRow.add( new UIText( strings.getKey( 'sidebar/geometry/torusKnot_geometry/radius' ) ).setClass( 'Label' ) );
	radiusRow.add( radius );

	container.add( radiusRow );

	// tube

	const tubeRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tubeRow → ${tubeRow}`);
	const tube = new UINumber( parameters.tube ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tube → ${tube}`);

	tubeRow.add( new UIText( strings.getKey( 'sidebar/geometry/torusKnot_geometry/tube' ) ).setClass( 'Label' ) );
	tubeRow.add( tube );

	container.add( tubeRow );

	// tubularSegments

	const tubularSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tubularSegmentsRow → ${tubularSegmentsRow}`);
	const tubularSegments = new UIInteger( parameters.tubularSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tubularSegments → ${tubularSegments}`);

	tubularSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/torusKnot_geometry/tubularsegments' ) ).setClass( 'Label' ) );
	tubularSegmentsRow.add( tubularSegments );

	container.add( tubularSegmentsRow );

	// radialSegments

	const radialSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radialSegmentsRow → ${radialSegmentsRow}`);
	const radialSegments = new UIInteger( parameters.radialSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radialSegments → ${radialSegments}`);

	radialSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/torusKnot_geometry/radialsegments' ) ).setClass( 'Label' ) );
	radialSegmentsRow.add( radialSegments );

	container.add( radialSegmentsRow );

	// p

	const pRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): pRow → ${pRow}`);
	const p = new UIInteger( parameters.p ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): p → ${p}`);

	pRow.add( new UIText( strings.getKey( 'sidebar/geometry/torusKnot_geometry/p' ) ).setClass( 'Label' ) );
	pRow.add( p );

	container.add( pRow );

	// q

	const qRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): qRow → ${qRow}`);
	const q = new UIInteger( parameters.q ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): q → ${q}`);

	qRow.add( new UIText( strings.getKey( 'sidebar/geometry/torusKnot_geometry/q' ) ).setClass( 'Label' ) );
	qRow.add( q );

	container.add( qRow );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		radius.setValue( parameters.radius );
		tube.setValue( parameters.tube );
		tubularSegments.setValue( parameters.tubularSegments );
		radialSegments.setValue( parameters.radialSegments );
		p.setValue( parameters.p );
		q.setValue( parameters.q );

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

		editor.execute( new SetGeometryCommand( editor, object, new THREE.TorusKnotGeometry(
			radius.getValue(),
			tube.getValue(),
			tubularSegments.getValue(),
			radialSegments.getValue(),
			p.getValue(),
			q.getValue()
		) ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
