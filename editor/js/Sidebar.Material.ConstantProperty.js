const logger = console;
import { UIRow, UISelect, UIText } from './libs/ui.js';
import { SetMaterialValueCommand } from './commands/SetMaterialValueCommand.js';

function SidebarMaterialConstantProperty( editor, property, name, options ) {
logger.debug(`>>> Entering SidebarMaterialConstantProperty(editor=${editor},property=${property},name=${name},options=${options})`);

	const signals = editor.signals;

	const container = new UIRow();
	logger.debug(`SidebarMaterialConstantProperty(editor=${editor},property=${property},name=${name},options=${options}): container → ${container}`);
	container.add( new UIText( name ).setClass( 'Label' ) );

	const constant = new UISelect().setOptions( options ).onChange( onChange );
	logger.debug(`SidebarMaterialConstantProperty(editor=${editor},property=${property},name=${name},options=${options}): constant → ${constant}`);
	container.add( constant );

	let object = null;
	let materialSlot = null;
	let material = null;

	function onChange() {

		const value = parseInt( constant.getValue() );

		if ( material[ property ] !== value ) {

			editor.execute( new SetMaterialValueCommand( editor, object, property, value, materialSlot ) );

		}

	}

	function update( currentObject, currentMaterialSlot = 0 ) {
	logger.debug(`>>> Entering update(currentObject=${currentObject},currentMaterialSlot=${currentMaterialSlot})`);

		object = currentObject;
		materialSlot = currentMaterialSlot;

		if ( object === null ) return;
		if ( object.material === undefined ) return;

		material = editor.getObjectMaterial( object, materialSlot );

		if ( property in material ) {

			constant.setValue( material[ property ] );
			container.setDisplay( '' );

		} else {

			container.setDisplay( 'none' );

		}

	logger.debug(`<<< Exiting update(currentObject=${currentObject},currentMaterialSlot=${currentMaterialSlot})`);
	}

	//

	signals.objectSelected.add( update );
	signals.materialChanged.add( update );

	logger.debug(`<<< Exiting SidebarMaterialConstantProperty(editor=${editor},property=${property},name=${name},options=${options})`);
	return container;

}

export { SidebarMaterialConstantProperty };
