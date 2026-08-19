import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UIInteger, UISelect, UICheckbox, UINumber } from './libs/ui.js';
import { UIPoints3 } from './libs/ui.three.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;

	// points

	const pointsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): pointsRow → ${pointsRow}`);
	pointsRow.add( new UIText( strings.getKey( 'sidebar/geometry/tube_geometry/path' ) ).setClass( 'Label' ) );

	const points = new UIPoints3().setValue( parameters.path.points ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): points → ${points}`);
	pointsRow.add( points );

	container.add( pointsRow );

	// radius

	const radiusRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radiusRow → ${radiusRow}`);
	const radius = new UINumber( parameters.radius ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radius → ${radius}`);

	radiusRow.add( new UIText( strings.getKey( 'sidebar/geometry/tube_geometry/radius' ) ).setClass( 'Label' ) );
	radiusRow.add( radius );

	container.add( radiusRow );

	// tubularSegments

	const tubularSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tubularSegmentsRow → ${tubularSegmentsRow}`);
	const tubularSegments = new UIInteger( parameters.tubularSegments ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tubularSegments → ${tubularSegments}`);

	tubularSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/tube_geometry/tubularsegments' ) ).setClass( 'Label' ) );
	tubularSegmentsRow.add( tubularSegments );

	container.add( tubularSegmentsRow );

	// radialSegments

	const radialSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radialSegmentsRow → ${radialSegmentsRow}`);
	const radialSegments = new UIInteger( parameters.radialSegments ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radialSegments → ${radialSegments}`);

	radialSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/tube_geometry/radialsegments' ) ).setClass( 'Label' ) );
	radialSegmentsRow.add( radialSegments );

	container.add( radialSegmentsRow );

	// closed

	const closedRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): closedRow → ${closedRow}`);
	const closed = new UICheckbox( parameters.closed ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): closed → ${closed}`);

	closedRow.add( new UIText( strings.getKey( 'sidebar/geometry/tube_geometry/closed' ) ).setClass( 'Label' ) );
	closedRow.add( closed );

	container.add( closedRow );

	// curveType

	const curveTypeRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveTypeRow → ${curveTypeRow}`);
	const curveType = new UISelect().setOptions( { centripetal: 'centripetal', chordal: 'chordal', catmullrom: 'catmullrom' } ).setValue( parameters.path.curveType ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveType → ${curveType}`);

	curveTypeRow.add( new UIText( strings.getKey( 'sidebar/geometry/tube_geometry/curvetype' ) ).setClass( 'Label' ), curveType );

	container.add( curveTypeRow );

	// tension

	const tensionRow = new UIRow().setDisplay( curveType.getValue() == 'catmullrom' ? '' : 'none' );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tensionRow → ${tensionRow}`);
	const tension = new UINumber( parameters.path.tension ).setStep( 0.01 ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): tension → ${tension}`);

	tensionRow.add( new UIText( strings.getKey( 'sidebar/geometry/tube_geometry/tension' ) ).setClass( 'Label' ), tension );

	container.add( tensionRow );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		tubularSegments.setValue( parameters.tubularSegments );
		radius.setValue( parameters.radius );
		radialSegments.setValue( parameters.radialSegments );
		closed.setValue( parameters.closed );

		points.setValue( parameters.path.points, false );
		curveType.setValue( parameters.path.curveType );
		tension.setValue( parameters.path.tension );

		tensionRow.setDisplay( curveType.getValue() == 'catmullrom' ? '' : 'none' );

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

		tensionRow.setDisplay( curveType.getValue() == 'catmullrom' ? '' : 'none' );

		editor.execute( new SetGeometryCommand( editor, object, new THREE.TubeGeometry(
			new THREE.CatmullRomCurve3( points.getValue(), closed.getValue(), curveType.getValue(), tension.getValue() ),
			tubularSegments.getValue(),
			radius.getValue(),
			radialSegments.getValue(),
			closed.getValue()
		) ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
