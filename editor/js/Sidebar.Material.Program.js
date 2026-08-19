const logger = console;
import { UIButton, UIRow, UIText } from './libs/ui.js';

function SidebarMaterialProgram( editor, property ) {
logger.debug(`>>> Entering SidebarMaterialProgram(editor=${editor},property=${property})`);

	const signals = editor.signals;
	const strings = editor.strings;

	let object = null;
	let materialSlot = null;
	let material = null;

	const container = new UIRow();
	logger.debug(`SidebarMaterialProgram(editor=${editor},property=${property}): container → ${container}`);
	container.add( new UIText( strings.getKey( 'sidebar/material/program' ) ).setClass( 'Label' ) );

	const programInfo = new UIButton( strings.getKey( 'sidebar/material/info' ) );
	logger.debug(`SidebarMaterialProgram(editor=${editor},property=${property}): programInfo → ${programInfo}`);
	programInfo.setMarginRight( '4px' );
	programInfo.onClick( function () {
	logger.debug('>>> Entering onClick()');

		signals.editScript.dispatch( object, 'programInfo' );

	} );
	container.add( programInfo );

	const programVertex = new UIButton( strings.getKey( 'sidebar/material/vertex' ) );
	logger.debug(`SidebarMaterialProgram(editor=${editor},property=${property}): programVertex → ${programVertex}`);
	programVertex.setMarginRight( '4px' );
	programVertex.onClick( function () {

		signals.editScript.dispatch( object, 'vertexShader' );

	} );
	container.add( programVertex );

	const programFragment = new UIButton( strings.getKey( 'sidebar/material/fragment' ) );
	logger.debug(`SidebarMaterialProgram(editor=${editor},property=${property}): programFragment → ${programFragment}`);
	programFragment.setMarginRight( '4px' );
	programFragment.onClick( function () {

		signals.editScript.dispatch( object, 'fragmentShader' );

	} );
	container.add( programFragment );
	logger.debug(`<<< Exiting SidebarMaterialProgram(editor=${editor},property=${property})`);

	function update( currentObject, currentMaterialSlot = 0 ) {
	logger.debug(`>>> Entering update(currentObject=${currentObject},currentMaterialSlot=${currentMaterialSlot})`);

		object = currentObject;
		materialSlot = currentMaterialSlot;

		if ( object === null ) return;
		if ( object.material === undefined ) return;

		material = editor.getObjectMaterial( object, materialSlot );

		if ( property in material ) {

			container.setDisplay( '' );

		} else {

			container.setDisplay( 'none' );

		}

	logger.debug(`<<< Exiting update(currentObject=${currentObject},currentMaterialSlot=${currentMaterialSlot})`);
	}

	//

	signals.objectSelected.add( update );
	signals.materialChanged.add( update );

	logger.debug('<<< Exiting onClick()');
	return container;

}

export { SidebarMaterialProgram };
