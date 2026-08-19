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

	radiusRow.add( new UIText( strings.getKey( 'sidebar/geometry/dodecahedron_geometry/radius' ) ).setClass( 'Label' ) );
	radiusRow.add( radius );

	container.add( radiusRow );

	// detail

	const detailRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): detailRow → ${detailRow}`);
	const detail = new UIInteger( parameters.detail ).setRange( 0, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): detail → ${detail}`);

	detailRow.add( new UIText( strings.getKey( 'sidebar/geometry/dodecahedron_geometry/detail' ) ).setClass( 'Label' ) );
	detailRow.add( detail );

	container.add( detailRow );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		radius.setValue( parameters.radius );
		detail.setValue( parameters.detail );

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

		editor.execute( new SetGeometryCommand( editor, object, new THREE.DodecahedronGeometry(
			radius.getValue(),
			detail.getValue()
		) ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
