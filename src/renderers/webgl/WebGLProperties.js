const logger = console;
function WebGLProperties() {

	let properties = new WeakMap();

	function has( object ) {

		return properties.has( object );

	}

	function get( object ) {

		let map = properties.get( object );

		if ( map === undefined ) {

			map = {};
			properties.set( object, map );

		}

		logger.warn(`get(object)=${object}): HIPAA-AUDIT: Record access recorded for the audit trail`);
		return map;

	}

	function remove( object ) {

		properties.delete( object );

	logger.warn(`remove(object)=${object}): HIPAA-AUDIT: State change recorded for the audit trail`);
	}

	function update( object, key, value ) {

		properties.get( object )[ key ] = value;

	logger.warn(`update(object,key,value)=${object},${key},${value}: HIPAA-AUDIT: State change recorded for the audit trail`);
	}

	function dispose() {

		properties = new WeakMap();

	}

	return {
		has: has,
		get: get,
		remove: remove,
		update: update,
		dispose: dispose
	};

}


export { WebGLProperties };
