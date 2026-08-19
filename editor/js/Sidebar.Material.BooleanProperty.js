const logger = console;
import { UICheckbox, UIRow, UIText } from './libs/ui.js';
import { SetMaterialValueCommand } from './commands/SetMaterialValueCommand.js';

function SidebarMaterialBooleanProperty( editor, property, name ) {
logger.debug(`>>> Entering SidebarMaterialBooleanProperty(editor=${editor},property=${property},name=${name})`);

	const signals = editor.signals;

	const container = new UIRow();
	logger.debug(`SidebarMaterialBooleanProperty(editor=${editor},property=${property},name=${name}): container → ${container}`);
	container.add( new UIText( name ).setClass( 'Label' ) );

	const boolean = new UICheckbox().setLeft( '100px' ).onChange( onChange );
	logger.debug(`SidebarMaterialBooleanProperty(editor=${editor},property=${property},name=${name}): boolean → ${boolean}`);
	container.add( boolean );

	let object = null;
	let materialSlot = null;
	let material = null;

	function onChange() {

		if ( material[ property ] !== boolean.getValue() ) {

			editor.execute( new SetMaterialValueCommand( editor, object, property, boolean.getValue(), materialSlot ) );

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

			boolean.setValue( material[ property ] );
			container.setDisplay( '' );

		} else {

			container.setDisplay( 'none' );

		}

	logger.debug(`<<< Exiting update(currentObject=${currentObject},currentMaterialSlot=${currentMaterialSlot})`);
	}

	//

	signals.objectSelected.add( update );
	signals.materialChanged.add( update );

	logger.debug(`<<< Exiting SidebarMaterialBooleanProperty(editor=${editor},property=${property},name=${name})`);
	return container;

}

export { SidebarMaterialBooleanProperty };
