# Privacy

The plugin sends the confirmed question, optional instruction, selected model and application key to `api.acedata.cloud` over HTTPS. Store the key in the FastGPT plugin secret. The plugin does not keep its own conversation history or telemetry.

The request contains no existing conversation ID and asks the service to disable history loading and account memory. Ace Chat may still save the new conversation under the actor associated with the application key; users of a shared key are not automatically isolated as separate Ace actors. FastGPT may also retain workflow inputs and outputs, including the returned conversation ID. Account operators and workflow administrators may have access to those records. See the [Ace Data Cloud privacy terms](https://platform.acedata.cloud/privacy) and your FastGPT installation's retention settings.
