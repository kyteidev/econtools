<script lang="ts">
	type Props = {
		name: string;
		size: string;
		placeholder?: string;
		color?: string;
		value: string;
		minLength?: number;
		maxLength?: number;
		pattern?: string;
		errorMessage?: string;
		required?: boolean;
	};

	let {
		name,
		size,
		placeholder,
		color = 'base-200',
		value = $bindable(),
		minLength,
		maxLength,
		pattern,
		errorMessage,
		required
	}: Props = $props();

	let error = $state('');
	let inputElement: HTMLInputElement;

	const validate = (input: HTMLInputElement) => {
		if (input.validity.valid) {
			error = '';
		} else if (input.validity.patternMismatch && errorMessage) {
			error = errorMessage;
		} else {
			// convert to lower and remove punctuation to match style lmao
			error = input.validationMessage.toLowerCase().replace(/\p{P}/gu, '');
		}
	};

	const oninvalid = (e: Event & { currentTarget: HTMLInputElement }) => {
		e.preventDefault();
		const input = e.currentTarget;
		validate(input);
	};

	$effect(() => {
		value = value;
		if (error) {
			validate(inputElement);
		}
	});
</script>

<div class="flex flex-col gap-1">
	<input
		bind:this={inputElement}
		{name}
		{placeholder}
		title={name}
		aria-label={name}
		bind:value
		minlength={minLength}
		maxlength={maxLength}
		{pattern}
		{required}
		aria-invalid={error ? 'true' : undefined}
		onblur={(e) => validate(e.currentTarget)}
		{oninvalid}
		class="transition-base rounded-xl border border-transparent p-2 focus:outline-0 focus-visible:ring-2 focus-visible:ring-content aria-invalid:border-error aria-invalid:ring-error {size} {color}"
	/>
	{#if error}
		<p class="ml-2 text-sm text-error">{error}</p>
	{/if}
</div>
