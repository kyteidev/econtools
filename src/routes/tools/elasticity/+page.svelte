<script>
	import ElasticityCalculator from '#lib/components/elasticity/ElasticityCalculator.svelte';
	import Header from '#lib/components/ui/Header.svelte';
</script>

<svelte:head>
	<title>elasticity calculator | econtools</title>
</svelte:head>
<div class="flex h-full w-full flex-col items-center space-y-2 bg-base-300 align-middle">
	<Header />
	<div class="flex w-full flex-1 justify-center">
		<ElasticityCalculator />
	</div>
</div>
