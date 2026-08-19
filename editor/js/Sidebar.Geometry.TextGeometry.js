const logger = console;
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

import { UIDiv, UIRow, UIText, UINumber, UIInteger, UIInput, UICheckbox } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters.options;

	// text

	const textRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): textRow → ${textRow}`);
	const text = new UIInput().setValue( parameters.text ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): text → ${text}`);

	textRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/text' ) ).setClass( 'Label' ) );
	textRow.add( text );

	container.add( textRow );

	// size

	const sizeRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): sizeRow → ${sizeRow}`);
	const size = new UINumber().setPrecision( 3 ).setValue( parameters.size ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): size → ${size}`);

	sizeRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/size' ) ).setClass( 'Label' ) );
	sizeRow.add( size );

	container.add( sizeRow );

	// depth

	const depthRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depthRow → ${depthRow}`);
	const depth = new UINumber().setPrecision( 3 ).setValue( parameters.depth ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depth → ${depth}`);

	depthRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/depth' ) ).setClass( 'Label' ) );
	depthRow.add( depth );

	container.add( depthRow );

	// curveSegments

	const curveSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveSegmentsRow → ${curveSegmentsRow}`);
	const curveSegments = new UIInteger( parameters.curveSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): curveSegments → ${curveSegments}`);

	curveSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/curveseg' ) ).setClass( 'Label' ) );
	curveSegmentsRow.add( curveSegments );

	container.add( curveSegmentsRow );

	// bevelEnabled

	const bevelEnabledRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelEnabledRow → ${bevelEnabledRow}`);
	const bevelEnabled = new UICheckbox( parameters.bevelEnabled ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelEnabled → ${bevelEnabled}`);

	bevelEnabledRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/bevelenabled' ) ).setClass( 'Label' ) );
	bevelEnabledRow.add( bevelEnabled );

	container.add( bevelEnabledRow );

	// bevelThickness

	const bevelThicknessRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelThicknessRow → ${bevelThicknessRow}`);
	const bevelThickness = new UINumber( parameters.bevelThickness ).setPrecision( 3 ).setRange( 0, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelThickness → ${bevelThickness}`);

	bevelThicknessRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/bevelthickness' ) ).setClass( 'Label' ) );
	bevelThicknessRow.add( bevelThickness );

	container.add( bevelThicknessRow );

	// bevelSize

	const bevelSizeRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelSizeRow → ${bevelSizeRow}`);
	const bevelSize = new UINumber( parameters.bevelSize ).setRange( 0, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelSize → ${bevelSize}`);

	bevelSizeRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/bevelsize' ) ).setClass( 'Label' ) );
	bevelSizeRow.add( bevelSize );

	container.add( bevelSizeRow );

	// bevelOffset

	const bevelOffsetRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelOffsetRow → ${bevelOffsetRow}`);
	const bevelOffset = new UINumber( parameters.bevelOffset ).setRange( 0, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelOffset → ${bevelOffset}`);

	bevelOffsetRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/bevelOffset' ) ).setClass( 'Label' ) );
	bevelOffsetRow.add( bevelOffset );

	container.add( bevelOffsetRow );


	// bevelSegments

	const bevelSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelSegmentsRow → ${bevelSegmentsRow}`);
	const bevelSegments = new UIInteger( parameters.bevelSegments ).setRange( 0, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): bevelSegments → ${bevelSegments}`);

	bevelSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/text_geometry/bevelseg' ) ).setClass( 'Label' ) );
	bevelSegmentsRow.add( bevelSegments );

	container.add( bevelSegmentsRow );

	function update() {
	logger.debug('>>> Entering update()');

		const options = {

			text: text.getValue(),
			font: parameters.font,

			size: size.getValue(),
			depth: depth.getValue(),
			curveSegments: curveSegments.getValue(),

			bevelEnabled: bevelEnabled.getValue(),
			bevelThickness: bevelThickness.getValue(),
			bevelSize: bevelSize.getValue(),
			bevelOffset: bevelOffset.getValue(),
			bevelSegments: bevelSegments.getValue()

		};

		const geometry = new TextGeometry( options.text, options );
		logger.debug(`update(): geometry → ${geometry}`);

		editor.execute( new SetGeometryCommand( editor, object, geometry ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	return container;

}

export { GeometryParametersPanel };
